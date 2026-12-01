const P = { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' }
const TABS = [
  ['Beranda', <svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3 3 10.5V20a1 1 0 0 0 1 1h5v-6h6v6h5a1 1 0 0 0 1-1v-9.5z" fill="currentColor" /></svg>],
  ['Peta', <svg {...P}><path d="m3 6.5 6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5zM9 4v13.5M15 6.5V20" /></svg>],
  ['Layanan', <svg {...P}><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>],
  ['Lapor', <svg {...P}><path d="M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM15 9.5h3.5M17 8l1.5 1.5L17 11" /></svg>],
]

// Official multicolour Google "G" mark.
function GoogleG({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

export default function TabBar({ active, onChange, user, onLogin, onLogout, authBusy }) {
  return (
    <nav className="tabs debug2" id='tabbar' aria-label="Navigasi utama">
      {TABS.map(([name, icon], idx) => (
        <a key={name} href="#"   id={`nav-tabs-btn-${idx}`} className={`${name === active ? 'on' : ''} xdebug2`} onClick={(e) => { e.preventDefault(); onChange(name) }}>
          {icon}{name}
        </a>
      ))}
      {user ? (
        <button
          type="button"
          className="nav-login-btn nav-user-btn"
          title={`Masuk sebagai ${user.name} \u2014 klik untuk keluar`}
          onClick={(e) => { e.preventDefault(); onLogout?.() }}
        >
          {user.picture ? (
            <img className="nav-user-avatar" src={user.picture} alt={user.name} referrerPolicy="no-referrer" />
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
          )}
          <span className="nav-user-name">{user.name.split(' ')[0]}</span>
        </button>
      ) : (
        <button
          type="button"
          className="nav-login-btn"
          disabled={authBusy}
          onClick={(e) => { e.preventDefault(); onLogin?.() }}
        >
          <GoogleG size={20} />
          {authBusy ? 'Memuat\u2026' : 'Masuk'}
        </button>
      )}
    </nav>
  )
}
