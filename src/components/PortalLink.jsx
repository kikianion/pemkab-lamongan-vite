import { useEffect, useState } from 'react'
import { fetchWebSettings } from '../api'

const FALLBACK_URL = 'https://lamongankab.go.id/beranda'

// Picks the external portal URL from backend web-settings, falling back to the
// official Lamongan site if the API is unavailable or returns nothing usable.
function pickUrl(s) {
  const candidates = [
    s?.portal_url,
    s?.website_url,
    s?.homepage_url,
    s?.beranda_url,
    s?.url,
    s?.website,
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && /^https?:\/\//i.test(c.trim())) return c.trim()
  }
  return FALLBACK_URL
}

/*
 * Desktop-only button shown below the TabBar, centered relative to it.
 * Navigates to the portal URL configured in the backend (web-settings),
 * or https://lamongankab.go.id/beranda when that is missing/unavailable.
 */
export default function PortalLink() {
  const [url, setUrl] = useState(FALLBACK_URL)

  useEffect(() => {
    let alive = true
    fetchWebSettings()
      .then((s) => { if (alive) setUrl(pickUrl(s)) })
      .catch(() => { if (alive) setUrl(FALLBACK_URL) })
    return () => { alive = false }
  }, [])

  return (
    <a
      className="portal-link"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title="Buka situs resmi"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 4h6v6" />
        <path d="M20 4 10 14" />
        <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
      </svg>
      <span>Web Kabupaten Lamongan</span>
    </a>
  )
}
