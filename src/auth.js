// Google Identity Services (GIS) SSO helper.
// Loads the official GIS script on demand, decodes the returned ID token (JWT),
// and persists the signed-in user in localStorage.

const GIS_SRC = 'https://accounts.google.com/gsi/client'
const STORAGE_KEY = 'pemkab.auth.user'

// VITE_GOOGLE_CLIENT_ID: OAuth 2.0 Web client ID from Google Cloud Console.
// Without it, Google SSO cannot run; we surface a clear console warning.
export const GOOGLE_CLIENT_ID = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function storeUser(user) {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore storage errors (private mode, quota) */
  }
}

// Decode the payload segment of a JWT ID token (no signature verification on the client).
function decodeJwt(token) {
  try {
    const payload = token.split('.')[1]
    const json = decodeURIComponent(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

let gisPromise = null

// Inject the GIS script once and resolve when `window.google.accounts` is ready.
function loadGis() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google)
  if (gisPromise) return gisPromise
  gisPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SRC}"]`)
    const onReady = () => {
      if (window.google?.accounts?.id) resolve(window.google)
      else reject(new Error('Google Identity Services failed to initialise'))
    }
    if (existing) {
      existing.addEventListener('load', onReady)
      existing.addEventListener('error', () => reject(new Error('Failed to load Google script')))
      if (window.google?.accounts?.id) onReady()
      return
    }
    const script = document.createElement('script')
    script.src = GIS_SRC
    script.async = true
    script.defer = true
    script.onload = onReady
    script.onerror = () => reject(new Error('Failed to load Google script'))
    document.head.appendChild(script)
  })
  return gisPromise
}

// Trigger Google sign-in. Resolves with the normalized user, or rejects on error/cancel.
export async function googleSignIn() {
  if (!GOOGLE_CLIENT_ID) {
    throw new Error('Missing VITE_GOOGLE_CLIENT_ID. Set it in .env.local to enable Google SSO.')
  }
  await loadGis()

  return new Promise((resolve, reject) => {
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      ux_mode: 'popup',
      callback: (response) => {
        const claims = response?.credential ? decodeJwt(response.credential) : null
        if (!claims) {
          reject(new Error('Google returned an invalid credential'))
          return
        }
        const user = {
          sub: claims.sub,
          name: claims.name || claims.email || 'Pengguna',
          email: claims.email || '',
          picture: claims.picture || '',
          credential: response.credential,
        }
        storeUser(user)
        resolve(user)
      },
    })
    // Opens the Google account chooser / consent popup.
    window.google.accounts.id.prompt((notification) => {
      // If the One Tap prompt is skipped/dismissed, fall back to the popup flow.
      if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
        try {
          window.google.accounts.id.disableAutoSelect()
        } catch {
          /* ignore */
        }
      }
    })
  })
}

export function googleSignOut() {
  try {
    if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect()
  } catch {
    /* ignore */
  }
  storeUser(null)
}
