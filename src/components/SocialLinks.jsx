const SOCIALS = [
  {
    key: 'ig',
    apiKeys: ['ig', 'instagram'],
    label: 'Instagram Pemkab Lamongan',
    href: 'https://www.instagram.com/lamongankab',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: 'yt',
    apiKeys: ['yt', 'youtube'],
    label: 'YouTube Pemkab Lamongan',
    href: 'https://www.youtube.com/@lamongankab',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.43zM9.75 15.02V8.48l5.75 3.27-5.75 3.27z" />
      </svg>
    ),
  },
  {
    key: 'x',
    apiKeys: ['x'],
    label: 'X Pemkab Lamongan',
    href: 'https://x.com/lamongankab',
    icon: (
      <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    key: 'fb',
    apiKeys: ['fb', 'facebook'],
    label: 'Facebook Pemkab Lamongan',
    href: 'https://www.facebook.com/lamongankab',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
      </svg>
    ),
  },
  {
    key: 'tt',
    apiKeys: ['tt', 'tiktok'],
    label: 'TikTok Pemkab Lamongan',
    href: 'https://www.tiktok.com/@lamongankab',
    icon: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    ),
  },
]

function resolveHref(social, socialMedia) {
  if (socialMedia && typeof socialMedia === 'object') {
    for (const k of social.apiKeys) {
      const val = typeof socialMedia[k] === 'string' ? socialMedia[k].trim() : ''
      if (val) return val
    }
  }
  return social.href
}

export default function SocialLinks({ socialMedia = null }) {
  return (
    <nav className="social-links" aria-label="Media sosial Pemkab Lamongan">
      {SOCIALS.map((s) => (
        <a
          key={s.key}
          className={`social-btn social-btn--${s.key}`}
          href={resolveHref(s, socialMedia)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.label}
          title={s.label}
        >
          {s.icon}
        </a>
      ))}
    </nav>
  )
}
