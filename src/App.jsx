import { useEffect, useState } from 'react'
import Sprite from './components/Sprite'
import portraitLeft from './assets/portrait-left.jpg'
import portraitRight from './assets/portrait-right.jpg'
import Header from './components/Header'
import MapSection from './components/MapSection'
import LifeCycle from './components/LifeCycle'
import DebugWidth from './components/DebugWidth'
import DebugOverlay from './components/DebugOverlay'
import DebugPanel from './components/DebugPanel'
import PortalLink from './components/PortalLink'
import ServicesTable from './components/ServicesTable'
import TabBar from './components/TabBar'
import LeaderModal, { LEADERS } from './components/LeaderModal'
import MarkerModal from './components/MarkerModal'
import SocialLinks from './components/SocialLinks'
import { getStoredUser, googleSignIn, googleSignOut } from './auth'
import { fetchWebSettings } from './api'

const KTP_STAGE = 2
const DEBUG2_STORAGE_KEY = 'snapgent-debug2-overlay'

export default function App() {
  const [stage, setStage] = useState(KTP_STAGE)
  const [query, setQuery] = useState('')
  const [hit, setHit] = useState({ id: null, tick: 0 })
  const [tab, setTab] = useState('Beranda')
  // Active life category button (Siklus hidup warga / Pariwisata / Industri / Dinas)
  const [cat, setCat] = useState('Siklus hidup warga')

  // Debug session active (panel visible). Initialised from env so existing
  // VITE_DEBUG_UI usage keeps working. `debug2` toggles the debug2 overlay only.
  const debugEnv = import.meta.env.VITE_DEBUG_UI
  const [debugActive] = useState(() => debugEnv === 'true' || debugEnv === '1' || debugEnv === '2')
  const [debug2, setDebug2] = useState(() => {
    try {
      const saved = localStorage.getItem(DEBUG2_STORAGE_KEY)
      if (saved === 'true' || saved === 'false') return saved === 'true'
    } catch {}
    return debugEnv === '2'
  })

  useEffect(() => {
    if (!debugActive) return
    try {
      localStorage.setItem(DEBUG2_STORAGE_KEY, String(debug2))
    } catch {}
  }, [debugActive, debug2])

  // Google SSO auth state (restored from localStorage on load)
  const [user, setUser] = useState(() => getStoredUser())
  const [authBusy, setAuthBusy] = useState(false)
  const [webSettings, setWebSettings] = useState(null)
  const [settingsReady, setSettingsReady] = useState(false)
  const [activeLeader, setActiveLeader] = useState(null)
  const [selectedMarker, setSelectedMarker] = useState(null)

  useEffect(() => {
    let alive = true
    fetchWebSettings()
      .then((s) => { if (alive && s) setWebSettings(s) })
      .finally(() => { if (alive) setSettingsReady(true) })
    return () => { alive = false }
  }, [])

  // Hide all page contents until initial assets + settings are ready and the
  // non-looping loader1.svg intro reveal has completed, then fade out the splash.
  useEffect(() => {
    if (!settingsReady) return
    const splash = document.getElementById('initial-splash')
    if (!splash) {
      document.documentElement.removeAttribute('data-splash')
      return
    }

    let cancelled = false
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    // loader1.svg finishes particle convergence + full logo reveal at 3.75s,
    // followed by a 1.2s glow pulse on the assembled logo before fade-out
    const minAnimMs = reducedMotion ? 250 : 4950

    const waitWindowLoad = new Promise((resolve) => {
      if (document.readyState === 'complete') {
        resolve()
        return
      }
      const onLoad = () => {
        window.removeEventListener('load', onLoad)
        resolve()
      }
      window.addEventListener('load', onLoad, { once: true })
      setTimeout(() => {
        window.removeEventListener('load', onLoad)
        resolve()
      }, 4500)
    })

    const waitFonts = document.fonts?.ready
      ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))])
      : Promise.resolve()

    const waitSplashImg = new Promise((resolve) => {
      const img = splash.querySelector('img')
      if (!img || img.classList.contains('splash-img-ready')) {
        resolve()
        return
      }
      const done = () => resolve()
      img.addEventListener('load', done, { once: true })
      img.addEventListener('error', done, { once: true })
      setTimeout(done, 2000)
    })

    const waitAnim = waitSplashImg.then(() => {
      const startedAt = typeof window.__SPLASH_START__ === 'number' ? window.__SPLASH_START__ : 0
      const elapsed = Math.max(0, performance.now() - startedAt)
      const remaining = Math.max(0, minAnimMs - elapsed)
      return new Promise((resolve) => setTimeout(resolve, remaining))
    })

    let raf1 = 0
    let raf2 = 0
    let cleanupTimer = 0

    Promise.all([waitWindowLoad, waitFonts, waitAnim]).then(() => {
      if (cancelled) return
      // Reveal page contents underneath the still-opaque splash overlay
      document.documentElement.setAttribute('data-splash', 'fading')
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          if (cancelled) return
          const finish = () => {
            splash.removeEventListener('transitionend', finish)
            clearTimeout(cleanupTimer)
            splash.remove()
            if (window.__SPLASH_BLOB_URL__) {
              URL.revokeObjectURL(window.__SPLASH_BLOB_URL__)
              window.__SPLASH_BLOB_URL__ = null
            }
            document.documentElement.removeAttribute('data-splash')
          }
          splash.addEventListener('transitionend', finish, { once: true })
          cleanupTimer = setTimeout(finish, 750)
          splash.classList.add('splash-fade-out')
        })
      })
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      clearTimeout(cleanupTimer)
    }
  }, [settingsReady])

  const bupatiName = (webSettings?.bupati_name && webSettings.bupati_name !== LEADERS.bupati.role)
    ? webSettings.bupati_name
    : LEADERS.bupati.name
  const wakilName = (webSettings?.wakil_bupati_name && webSettings.wakil_bupati_name !== LEADERS.wakil.role)
    ? webSettings.wakil_bupati_name
    : LEADERS.wakil.name
  const bupatiSrc = webSettings?.bupati_avatar || webSettings?.bupati?.foto_url || portraitLeft
  const wakilSrc = webSettings?.wakil_avatar || webSettings?.wakil_bupati?.foto_url || portraitRight
  const onPortraitError = (fallback) => (e) => {
    if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback
  }

  const handleLogin = async () => {
    setAuthBusy(true)
    try {
      const u = await googleSignIn()
      setUser(u)
    } catch (err) {
      console.warn('Google sign-in failed:', err?.message || err)
      // Surface a lightweight alert so the user knows why nothing happened.
      if (typeof window !== 'undefined') window.alert(err?.message || 'Gagal masuk dengan Google.')
    } finally {
      setAuthBusy(false)
    }
  }

  const handleLogout = () => {
    googleSignOut()
    setUser(null)
  }

  // Map marker click: highlight pin and open description modal dialog
  const handlePinClick = (pin) => {
    setHit((h) => ({ id: pin.id, tick: h.tick + 1 }))
    setSelectedMarker(pin)
  }

  // "View on map" from Layanan table: keep stage sync
  const handleViewOnMap = (service) => {
    setTab('Peta')
    handlePinClick(service)
    if (typeof service.stage_id === 'number') {
      setStage(service.stage_id - 1)
    }
  }

  const isMapMode = tab === 'Peta'
  const isLayananMode = tab === 'Layanan'

  return (
    <main
      className={`app xdebug${isMapMode ? ' map-mode' : ''}${
        isLayananMode ? ' layanan-mode' : ''
      }`}
    >
      <Sprite />
      <div className="side-col left">
        <div className="side-col-top">
          <button
            type="button"
            className="leader-card"
            onClick={() => setActiveLeader('bupati')}
            aria-label={`Lihat biografi ${LEADERS.bupati.role} ${bupatiName}`}
          >
            <span className="leader-role">{LEADERS.bupati.role}</span>
            <img
              className="side-portrait left"
              src={bupatiSrc}
              alt={`${LEADERS.bupati.role} — ${bupatiName}`}
              onError={onPortraitError(portraitLeft)}
            />
            <span className="leader-divider" aria-hidden="true" />
            <p className="leader-name">{bupatiName}</p>
            <span className="leader-cta">Lihat Biografi ›</span>
          </button>
        </div>
        <div className="side-col-bottom">
          <SocialLinks socialMedia={webSettings?.social_media} />
        </div>
      </div>

      {/* Floating search form morphs between header and tabular header */}
      <form
        className={`search morphing-search ${isLayananMode ? 'docked-table' : 'docked-header'}`}
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <input
          type="search"
          placeholder="Cari layanan publik..."
          aria-label="Cari layanan"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            style={{
              background: 'none',
              border: 'none',
              color: '#667',
              cursor: 'pointer',
              fontSize: '16px',
              padding: '0 4px',
            }}
          >
            ✕
          </button>
        )}
      </form>

      {/* Single persistent morphing TabBar (ghost glide animation between header center and top-left map pill) */}
      <div className={`nav-morph-container ${isMapMode ? 'docked-map' : 'docked-header'}`}>
        <TabBar active={tab} onChange={setTab} user={user} onLogin={handleLogin} onLogout={handleLogout} authBusy={authBusy} />
        <PortalLink />
      </div>

      <Header onLeaderClick={setActiveLeader}>
        {/* Placeholder spacer in header grid */}
        <div className="header-search-anchor" />
      </Header>

      {/* When in Layanan tab, show full Tabular view */}
      {isLayananMode ? (
        <ServicesTable
          query={query}
          onSelectService={(s) => {
            if (s.stage_id) setStage(s.stage_id - 1)
          }}
          onViewOnMap={handleViewOnMap}
        />
      ) : (
        <>
          <MapSection
            query={query}
            hit={hit}
            onPin={handlePinClick}
            currentStage={stage}
            category={cat}
          />
          <LifeCycle cur={stage} setCur={setStage} activeServiceId={hit.id} cat={cat} setCat={setCat} />
        </>
      )}

      {/* Mobile & tablet social media links */}
      <div className="mobile-social-links">
        <SocialLinks socialMedia={webSettings?.social_media} />
      </div>

      {/* Mobile bottom navigation */}
      <div className="mobile-bottom-tabs debug2">
        <TabBar active={tab} onChange={setTab} user={user} onLogin={handleLogin} onLogout={handleLogout} authBusy={authBusy} />
      </div>

      <div className="side-col right">
        <div className="side-col-top">
          <button
            type="button"
            className="leader-card"
            onClick={() => setActiveLeader('wakil')}
            aria-label={`Lihat biografi ${LEADERS.wakil.role} ${wakilName}`}
          >
            <span className="leader-role">{LEADERS.wakil.role}</span>
            <img
              className="side-portrait right"
              src={wakilSrc}
              alt={`${LEADERS.wakil.role} — ${wakilName}`}
              onError={onPortraitError(portraitRight)}
            />
            <span className="leader-divider" aria-hidden="true" />
            <p className="leader-name">{wakilName}</p>
            <span className="leader-cta">Lihat Biografi ›</span>
          </button>
        </div>
        <div className="side-col-bottom" />
      </div>
      <footer className="app-footer">Diskominfo Kabupaten Lamongan &copy;2027</footer>
      <LeaderModal
        leader={activeLeader ? LEADERS[activeLeader] : null}
        avatarSrc={activeLeader === 'bupati' ? bupatiSrc : wakilSrc}
        displayName={activeLeader === 'bupati' ? bupatiName : wakilName}
        onClose={() => setActiveLeader(null)}
      />
      <MarkerModal
        marker={selectedMarker}
        onClose={() => setSelectedMarker(null)}
      />
      {debugActive && debug2 && <DebugOverlay level={2} />}
      {debugActive && <DebugPanel checked={debug2} setChecked={setDebug2} />}
    </main>
  )
}
