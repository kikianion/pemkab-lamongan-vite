import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Icon, { Lines } from './Icon'
import ServiceCards from './ServiceCards'
import { STAGES, TOURISM, INDUSTRI, DINAS } from '../data'
import { fetchTourism } from '../api'

const Chevron = ({ d }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

const CATEGORIES = ['Siklus hidup warga', 'Pariwisata', 'Industri', 'Dinas']

// Tabs that show a plain vertical list of cards (no lifecycle grouping)
const LIST_PANELS = {
  Pariwisata: TOURISM,
  Industri: INDUSTRI,
  Dinas: DINAS,
}

export default function LifeCycle({ cur, setCur, activeServiceId, cat: catProp, setCat: setCatProp }) {
  const x0 = useRef(null)
  const catsRef = useRef(null)
  const wrapRef = useRef(null)
  const railRef = useRef(null)
  const lastPos = useRef({ rect: null, map: null })
  // Active category can be controlled by parent (so the map can filter by it)
  const [catLocal, setCatLocal] = useState(CATEGORIES[0])
  const cat = catProp ?? catLocal
  const setCat = setCatProp ?? setCatLocal

  // Scale stage icons (desktop) and labels (all viewports) proportionally when the
  // rail is too narrow for their natural sizes. Writes --ic-scale and --lb-scale on the rail.
  useEffect(() => {
    const rail = railRef.current
    if (!rail || typeof ResizeObserver === 'undefined') return
    const DESKTOP = window.matchMedia('(min-width: 768px)')

    const measure = () => {
      const items = rail.querySelectorAll('.item')
      const n = items.length
      if (!n) return
      // Usable content width per item (border-box minus horizontal padding),
      // so icons and labels fit inside the padded frame with a breathing gap.
      const itemCs = getComputedStyle(items[0])
      const padX = parseFloat(itemCs.paddingLeft) + parseFloat(itemCs.paddingRight)
      const colW = items[0].getBoundingClientRect().width - padX
      if (!colW) return

      if (!DESKTOP.matches) {
        rail.style.removeProperty('--ic-scale')
      } else {
        // Natural icon size from the CSS variable on .life
        const lifeEl = rail.closest('.life') || rail
        const cs = getComputedStyle(lifeEl)
        const icStr = cs.getPropertyValue('--ic').trim()
        const ic = parseFloat(icStr) || 58
        // Leave a small breathing gap between circles; never scale up above 1.
        const target = Math.min(1, (colW * 0.92) / ic)
        rail.style.setProperty('--ic-scale', String(Math.max(0.4, target)))
      }

      // Measure natural (unscaled) label widths in the same frame (no paint occurs in between)
      // and shrink --lb-scale uniformly so no stage label collides with its neighbor.
      const spans = rail.querySelectorAll('.lb > span')
      if (spans.length) {
        rail.style.setProperty('--lb-scale', '1')
        let maxW = 0
        spans.forEach((sp) => {
          const w = sp.scrollWidth
          if (w > maxW) maxW = w
        })
        const lbScale = maxW > 0 ? Math.min(1, Math.max(0.55, (colW * 0.94) / maxW)) : 1
        rail.style.setProperty('--lb-scale', lbScale.toFixed(3))
      }
    }

    let raf = 0
    const schedule = () => {
      if (raf) return
      raf = requestAnimationFrame(() => { raf = 0; measure() })
    }
    const ro = new ResizeObserver(schedule)
    ro.observe(rail)
    Array.from(rail.querySelectorAll('.item')).forEach((el) => ro.observe(el))
    DESKTOP.addEventListener('change', schedule)
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      ro.disconnect()
      DESKTOP.removeEventListener('change', schedule)
      window.removeEventListener('resize', schedule)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [cat])

  // FLIP: when switching Beranda <-> Peta the category buttons jump between layouts
  // (in-flow row <-> floating overlay). Animate them from their old position to the new one.
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const map = !!document.querySelector('.app.map-mode')
    const rect = el.getBoundingClientRect()
    const prev = lastPos.current
    if (prev.rect && prev.map !== map && typeof el.animate === 'function'
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const dx = prev.rect.left - rect.left
      const dy = prev.rect.top - rect.top
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.6 },
            { transform: 'translate(0, 0)', opacity: 1 },
          ],
          { duration: 600, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
        )
      }
    }
    lastPos.current = { rect, map }
  })
  const scrollCats = (dir) => {
    const el = catsRef.current
    if (el) el.scrollBy({ left: dir * Math.max(120, el.clientWidth * 0.6), behavior: 'smooth' })
  }
  const [apiTourism, setApiTourism] = useState(null)

  useEffect(() => {
    let isMounted = true
    fetchTourism().then((data) => {
      if (!isMounted) return
      setApiTourism(Array.isArray(data) && data.length > 0 ? data : null)
    })
    return () => { isMounted = false }
  }, [])

  // Pariwisata: API data when available, otherwise the local fallback list
  const tourismItems = apiTourism
    ? apiTourism.map((t) => ({
        id: t.id,
        icon: t.icon_url || t.icon_raw ? 'doc' : (t.icon || 'doc'),
        iconUrl: t.icon_url || null,
        iconRaw: t.icon_url ? null : (t.icon_raw || null),
        title: t.title ?? t.nama ?? t.name ?? '',
        url: t.url ?? null,
      }))
    : TOURISM
  const listItems = cat === 'Pariwisata' ? tourismItems : LIST_PANELS[cat]
  const isAll = cur === 'all'
  const curNum = typeof cur === 'number' ? cur : -1

  const go = (k) => setCur(Math.max(0, Math.min(STAGES.length - 1, k)))

  return (
    <section className="life xdebug2" aria-label="Siklus hidup warga" id="life">
      <div className="life-cats-wrap">
      <button type="button" className="life-cats-arrow l" aria-label="Kategori sebelumnya" onClick={() => scrollCats(-1)}><Chevron d="m15 5-7 7 7 7" /></button>
      <div ref={catsRef} className="life-cats debug2" role="tablist" aria-label="Kategori" id="life-cats">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            className={`life-cat${cat === c ? ' on' : ''}`}
            onClick={(e) => {
              setCat(c)
              e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <button type="button" className="life-cats-arrow r" aria-label="Kategori berikutnya" onClick={() => scrollCats(1)}><Chevron d="m9 5 7 7-7 7" /></button>
      </div>
      {cat === CATEGORIES[0] && (
      <div className="life-panel" role="tabpanel" id="life-panel-siklus" aria-label={CATEGORIES[0]}>
      <div className="life-header-row xdebug2" id="life-header-row">
        <h2>SIKLUS HIDUP WARGA</h2>
        <button
          type="button"
          className={`all-stages-btn${isAll ? ' active' : ''}`}
          onClick={() => setCur(isAll ? 0 : 'all')}
          title="Tampilkan semua layanan dan titik lokasi tanpa filter tahapan"
        >
          <span className="dot"></span>
          <span>{isAll ? '✓ Semua Layanan (Aktif)' : 'Tampilkan Semua Layanan'}</span>
        </button>
      </div>

      <div className="life-body debug2">
      <div
        ref={railRef}
        className="rail"
        onPointerDown={(e) => (x0.current = e.clientX)}
        onPointerUp={(e) => {
          if (x0.current !== null && Math.abs(e.clientX - x0.current) > 40) {
            const nextIdx = (curNum >= 0 ? curNum : 0) + (e.clientX < x0.current ? 1 : -1)
            go(nextIdx)
          }
          x0.current = null
        }}
      >
        {STAGES.map((s, k) => (
          <button
            key={k}
            id={'life-stage-btn'+k}
            className={`debug2 item${k === curNum ? ' on' : ''}${curNum >= 0 && k < curNum ? ' done' : ''}`}
            aria-pressed={k === curNum}
            onClick={() => go(k)}
          >
            <span className="ic"><Icon name={s.icon} /></span>
            <span className="lb"><span><Lines lines={s.label} /></span></span>
            <span className="tr" />
            <span className="chip">&#x2B24;</span>
          </button>
        ))}
      </div>
      <button className="arrow l " aria-label="Sebelumnya" disabled={curNum <= 0} onClick={() => go(curNum - 1)}><Chevron d="m15 5-7 7 7 7" /></button>
      <button className="arrow r " aria-label="Berikutnya" disabled={curNum >= STAGES.length - 1} onClick={() => go(curNum + 1)}><Chevron d="m9 5 7 7-7 7" /></button>
      </div>
      <ServiceCards stage={cur} activeServiceId={activeServiceId} />
      </div>
      )}

      {LIST_PANELS[cat] && (
      <div className="life-panel debug2" role="tabpanel" key={cat} id={`life-panel-${cat.toLowerCase()}`} aria-label={cat}>
        <div className="life-header-row">
          <h2>{cat.toUpperCase()}</h2>
        </div>
        <div className="cards cards-vertical">
          {listItems.map((item) => (
            <button
              className="card"
              key={item.id}
              type="button"
              onClick={() => item.url && window.open(item.url, '_blank')}
            >
              <span className="tile"><Icon name={item.icon} url={item.iconUrl} raw={item.iconRaw} /></span>
              <b>{item.title}</b>
            </button>
          ))}
        </div>
      </div>
      )}
    </section>
  )
}
