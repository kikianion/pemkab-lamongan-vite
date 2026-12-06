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
import { getStoredUser, googleSignIn, googleSignOut } from './auth'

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

  // Map marker click: highlight only, do not change lifecycle stage
  const handlePinClick = (pin) => {
    setHit((h) => ({ id: pin.id, tick: h.tick + 1 }))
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
      <img className="side-portrait left" src={portraitLeft} alt="Bupati Lamongan" />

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

      <Header>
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

      {/* Mobile bottom navigation */}
      <div className="mobile-bottom-tabs debug2">
        <TabBar active={tab} onChange={setTab} user={user} onLogin={handleLogin} onLogout={handleLogout} authBusy={authBusy} />
      </div>

      <img className="side-portrait right" src={portraitRight} alt="Wakil Bupati Lamongan" />
      <footer className="app-footer">Diskominfo Kabupaten Lamongan &copy;2027</footer>
      {debugActive && debug2 && <DebugOverlay level={2} />}
      {debugActive && <DebugPanel checked={debug2} setChecked={setDebug2} />}
    </main>
  )
}
