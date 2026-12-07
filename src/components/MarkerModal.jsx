import { useEffect, useState } from 'react'
import Icon from './Icon'
import { fetchMarkerDetail } from '../api'

// Defensive client-side HTML sanitizer (backend also sanitizes via HtmlSanitizer).
function sanitizeHtml(html) {
  if (!html) return ''
  return String(html)
    .replace(/<(script|style|iframe|object|embed|applet|form|input|textarea|button)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?(script|style|iframe|object|embed|applet|form|input|textarea|button)\b[^>]*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\b(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)\s*:[^"']*\2/gi, '$1=$2#$2')
    .trim()
}

function formatRupiah(val) {
  if (val === null || val === undefined || val === '') return null
  const num = Number(val)
  if (!Number.isFinite(num)) return null
  if (num === 0) return 'Gratis'
  return `Rp ${num.toLocaleString('id-ID')}`
}

const ENTITY_LABELS = {
  service: 'Layanan Publik',
  pariwisata: 'Pariwisata',
  industri: 'Industri',
  dinas: 'Kantor Dinas & Lembaga',
}

export default function MarkerModal({ marker, onClose }) {
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!marker) {
      setDetail(null)
      setLoading(false)
      return undefined
    }
    let alive = true
    setDetail(null)
    if (marker.entityType && marker.rawId != null) {
      setLoading(true)
      fetchMarkerDetail(marker.entityType, marker.rawId).then((data) => {
        if (!alive) return
        if (data) setDetail(data)
        setLoading(false)
      })
    }
    return () => { alive = false }
  }, [marker])

  useEffect(() => {
    if (!marker) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [marker, onClose])

  if (!marker) return null

  // Merge fresh API detail over the marker's initial snapshot
  const merged = {
    name: detail?.title || detail?.nama || marker.name,
    categoryBadge:
      detail?.kategori_label ||
      (detail?.stage?.label
        ? (Array.isArray(detail.stage.label) ? detail.stage.label.join(' ') : detail.stage.label)
        : null) ||
      marker.kategoriLabel ||
      marker.stageLabel ||
      ENTITY_LABELS[marker.entityType] ||
      'Informasi Lokasi',
    typeLabel: ENTITY_LABELS[marker.entityType] || null,
    description: detail?.description ?? detail?.deskripsi ?? marker.description ?? marker.deskripsi ?? '',
    alamat: detail?.alamat ?? marker.alamat ?? null,
    kecamatan: detail?.kecamatan ?? marker.kecamatan ?? null,
    jamBuka: detail?.jam_buka ?? detail?.jam_layanan ?? marker.jamBuka ?? marker.jamLayanan ?? null,
    hargaTiket: detail?.harga_tiket ?? marker.hargaTiket ?? null,
    jenisUsaha: detail?.jenis_usaha ?? marker.jenisUsaha ?? null,
    pemilik: detail?.pemilik ?? marker.pemilik ?? null,
    pimpinan: detail?.pimpinan ?? marker.pimpinan ?? null,
    telepon: detail?.telepon ?? marker.telepon ?? null,
    email: detail?.email ?? marker.email ?? null,
    gambarUrl: detail?.gambar_url ?? marker.gambarUrl ?? null,
    url: detail?.url ?? marker.url ?? null,
    latitude: detail?.latitude ?? detail?.lat ?? marker.latitude ?? marker.lat ?? null,
    longitude: detail?.longitude ?? detail?.lon ?? marker.longitude ?? marker.lon ?? null,
    googleMapsUrl: detail?.google_maps_url ?? marker.googleMapsUrl ?? null,
  }

  const rawDesc = String(merged.description || '').trim()
  const isHtml = /<[a-z][\s\S]*>/i.test(rawDesc)
  const safeHtml = isHtml ? sanitizeHtml(rawDesc) : ''
  const ticketText = formatRupiah(merged.hargaTiket)
  const latNum = merged.latitude !== null && merged.latitude !== '' ? Number(merged.latitude) : NaN
  const lonNum = merged.longitude !== null && merged.longitude !== '' ? Number(merged.longitude) : NaN
  const hasCoords = Number.isFinite(latNum) && Number.isFinite(lonNum)
  const coordText = hasCoords ? `${latNum.toFixed(6)}, ${lonNum.toFixed(6)}` : null
  const mapsUrl = merged.googleMapsUrl || (hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latNum},${lonNum}`)}`
    : null)

  const metaRows = [
    merged.alamat && { label: 'Alamat', value: merged.alamat },
    merged.kecamatan && { label: 'Kecamatan', value: merged.kecamatan },
    merged.jamBuka && { label: marker.entityType === 'dinas' ? 'Jam Layanan' : 'Jam Buka', value: merged.jamBuka },
    ticketText && { label: 'Harga Tiket', value: ticketText },
    merged.jenisUsaha && { label: 'Jenis Usaha', value: merged.jenisUsaha },
    merged.pimpinan && { label: 'Pimpinan', value: merged.pimpinan },
    merged.pemilik && { label: 'Pemilik', value: merged.pemilik },
    merged.telepon && { label: 'Telepon', value: merged.telepon },
    merged.email && { label: 'Email', value: merged.email },
  ].filter(Boolean)

  return (
    <div
      className="leader-modal-backdrop marker-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="marker-modal-title"
      onClick={onClose}
    >
      <div className="leader-modal marker-modal" data-tone={marker.tone || 'teal'} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="leader-modal-close"
          aria-label="Tutup informasi lokasi"
          onClick={onClose}
        >
          ✕
        </button>

        {merged.gambarUrl && (
          <div className="marker-modal-cover">
            <img src={merged.gambarUrl} alt={merged.name} />
          </div>
        )}

        <div className="marker-modal-hero">
          <div className="marker-modal-icon" data-tone={marker.tone || 'teal'}>
            <Icon name={marker.icon} url={marker.iconUrl} raw={marker.iconRaw} />
          </div>
          <div className="marker-modal-head">
            <div className="leader-modal-badges">
              {merged.typeLabel && merged.typeLabel !== merged.categoryBadge && (
                <span className="leader-role">{merged.typeLabel}</span>
              )}
              <span className="leader-period-badge">{merged.categoryBadge}</span>
            </div>
            <h2 id="marker-modal-title" className="leader-modal-name">{merged.name}</h2>
            {(merged.kecamatan || merged.alamat) && (
              <p className="leader-modal-meta">
                <span>{[merged.alamat, merged.kecamatan && `Kec. ${merged.kecamatan}`].filter(Boolean).join(' • ')}</span>
              </p>
            )}
          </div>
        </div>

        <div className="leader-modal-body marker-modal-body">
          <section className="leader-section">
            <h3>Deskripsi</h3>
            {loading && !rawDesc ? (
              <p className="marker-desc-empty">Memuat deskripsi...</p>
            ) : rawDesc ? (
              isHtml ? (
                <div
                  className="marker-desc-html"
                  dangerouslySetInnerHTML={{ __html: safeHtml }}
                />
              ) : (
                <p className="leader-summary">{rawDesc}</p>
              )
            ) : (
              <p className="marker-desc-empty">Belum ada deskripsi untuk lokasi ini.</p>
            )}
          </section>

          {metaRows.length > 0 && (
            <section className="leader-section">
              <h3>Informasi Detail</h3>
              <dl className="marker-meta-grid">
                {metaRows.map((row) => (
                  <div key={row.label} className="marker-meta-item">
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {mapsUrl && (
            <section className="leader-section">
              <h3>Lokasi Google Maps</h3>
              <a
                className="marker-maps-card"
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Buka lokasi di Google Maps"
              >
                <span className="marker-maps-pin" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </span>
                <span className="marker-maps-info">
                  <strong>Buka Lokasi di Google Maps</strong>
                  {coordText && <small>{coordText}</small>}
                </span>
                <span className="marker-maps-arrow" aria-hidden="true">↗</span>
              </a>
            </section>
          )}

          {merged.url && (
            <div className="marker-modal-actions">
              <a
                className="marker-action-btn primary"
                href={merged.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buka Layanan ↗
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
