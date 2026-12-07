import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT_PATH = path.join(ROOT, 'src', 'data.js')

// Read VITE_API_BASE from .env.local when present, fallback to http://127.0.0.1:8000/api
function resolveApiBase() {
  if (process.env.VITE_API_BASE) return process.env.VITE_API_BASE.replace(/\/+$/, '')
  const envLocal = path.join(ROOT, '.env.local')
  if (fs.existsSync(envLocal)) {
    const raw = fs.readFileSync(envLocal, 'utf-8')
    const m = raw.match(/^\s*VITE_API_BASE\s*=\s*(.+)\s*$/m)
    if (m && /^https?:\/\//i.test(m[1].trim())) {
      return m[1].trim().replace(/\/+$/, '')
    }
  }
  return 'http://127.0.0.1:8000/api'
}

const API_BASE = resolveApiBase()

async function getJson(endpoint) {
  const url = `${API_BASE}/${endpoint}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`GET ${url} failed with HTTP ${res.status}`)
  return res.json()
}

function cleanMapService(s) {
  return {
    id: s.id,
    stage_id: s.stage_id,
    icon: s.icon ?? 'doc',
    title: s.title,
    description: s.description ?? s.deskripsi ?? null,
    url: s.url ?? null,
    latitude: s.latitude ?? s.lat ?? null,
    longitude: s.longitude ?? s.lon ?? null,
    left_pct: s.left_pct ?? null,
    top_pct: s.top_pct ?? null,
    tone: s.tone ?? 'teal',
    map_label: s.map_label ?? null,
    google_maps_url: s.google_maps_url ?? null,
    sort_order: s.sort_order ?? 0,
  }
}

function cleanMapWisata(r) {
  return {
    id: r.id,
    nama: r.nama,
    kategori: r.kategori ?? null,
    icon: r.icon ?? null,
    deskripsi: r.deskripsi ?? r.description ?? null,
    alamat: r.alamat ?? null,
    kecamatan: r.kecamatan ?? null,
    latitude: r.latitude ?? r.lat ?? null,
    longitude: r.longitude ?? r.lon ?? null,
    jam_buka: r.jam_buka ?? null,
    harga_tiket: r.harga_tiket ?? null,
    gambar_url: r.gambar_url ?? null,
    url: r.url ?? null,
    google_maps_url: r.google_maps_url ?? null,
    kategori_label: r.kategori_label ?? null,
    icon_url: r.icon_url ?? null,
    icon_is_animated: Boolean(r.icon_is_animated),
  }
}

function cleanMapIndustri(r) {
  return {
    id: r.id,
    nama: r.nama,
    kategori: r.kategori ?? null,
    jenis_usaha: r.jenis_usaha ?? null,
    icon: r.icon ?? null,
    deskripsi: r.deskripsi ?? r.description ?? null,
    alamat: r.alamat ?? null,
    kecamatan: r.kecamatan ?? null,
    latitude: r.latitude ?? r.lat ?? null,
    longitude: r.longitude ?? r.lon ?? null,
    pemilik: r.pemilik ?? null,
    telepon: r.telepon ?? null,
    jumlah_tenaga_kerja: r.jumlah_tenaga_kerja ?? null,
    nilai_investasi: r.nilai_investasi ?? null,
    gambar_url: r.gambar_url ?? null,
    url: r.url ?? null,
    google_maps_url: r.google_maps_url ?? null,
    kategori_label: r.kategori_label ?? null,
    icon_url: r.icon_url ?? null,
    icon_is_animated: Boolean(r.icon_is_animated),
  }
}

function cleanMapDinas(r) {
  return {
    id: r.id,
    nama: r.nama,
    kategori: r.kategori ?? null,
    icon: r.icon ?? null,
    deskripsi: r.deskripsi ?? r.description ?? null,
    alamat: r.alamat ?? null,
    kecamatan: r.kecamatan ?? null,
    latitude: r.latitude ?? r.lat ?? null,
    longitude: r.longitude ?? r.lon ?? null,
    pimpinan: r.pimpinan ?? null,
    telepon: r.telepon ?? null,
    email: r.email ?? null,
    jam_layanan: r.jam_layanan ?? null,
    gambar_url: r.gambar_url ?? null,
    url: r.url ?? null,
    google_maps_url: r.google_maps_url ?? null,
    kategori_label: r.kategori_label ?? null,
    icon_url: r.icon_url ?? null,
    icon_is_animated: Boolean(r.icon_is_animated),
  }
}

async function main() {
  console.log(`Syncing src/data.js from ${API_BASE} ...`)
  const [stagesRaw, servicesRaw, mapServicesRaw, tourismRaw, mapWisataRaw, mapIndustriRaw, mapDinasRaw] =
    await Promise.all([
      getJson('stages'),
      getJson('services'),
      getJson('services/map'),
      getJson('pariwisata'),
      getJson('pariwisata/map'),
      getJson('industri/map'),
      getJson('dinas/map'),
    ])

  const stages = stagesRaw
    .filter((s) => s.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((s) => ({
      id: s.id,
      label: Array.isArray(s.label) ? s.label : [String(s.label || '')],
      icon: s.icon || 'doc',
    }))

  // Group all services by 0-based stage index (stage_id - 1) for ServiceCards fallback
  const cards = {}
  for (const s of servicesRaw) {
    const idx = typeof s.stage_id === 'number' ? s.stage_id - 1 : 0
    if (!cards[idx]) cards[idx] = []
    cards[idx].push([s.icon || 'doc', s.title])
  }

  const tourism = tourismRaw.map((r) => ({
    id: r.id,
    icon: r.icon || 'doc',
    title: r.nama || r.title,
    url: r.url ?? null,
  }))

  const industri = mapIndustriRaw.map((r) => ({
    id: r.id,
    icon: r.icon || 'work',
    title: r.nama || r.title,
    url: r.url ?? null,
  }))

  const dinas = mapDinasRaw.map((r) => ({
    id: r.id,
    icon: r.icon || 'id',
    title: r.nama || r.title,
    url: r.url ?? null,
  }))

  const mapServices = mapServicesRaw.map(cleanMapService)
  const mapWisata = mapWisataRaw.map(cleanMapWisata)
  const mapIndustri = mapIndustriRaw.map(cleanMapIndustri)
  const mapDinas = mapDinasRaw.map(cleanMapDinas)

  const pins = mapServices
    .filter((s) => Number.isFinite(Number(s.left_pct)) && Number.isFinite(Number(s.top_pct)))
    .map((s) => ({
      id: s.id,
      tone: s.tone || 'teal',
      icon: s.icon || 'doc',
      name: s.title,
      label: Array.isArray(s.map_label) && s.map_label.length ? s.map_label : [s.title],
      left: Number(s.left_pct),
      top: Number(s.top_pct),
    }))

  const syncedAt = new Date().toISOString()
  const lines = [
    `// Auto-persisted snapshot from ${API_BASE} at ${syncedAt}`,
    `// Regenerate anytime with: npm run sync:data`,
    '',
    `export const STAGES = ${JSON.stringify(stages, null, 2)}`,
    '',
    `export const CARDS = ${JSON.stringify(cards, null, 2)}`,
    '',
    `export const TOURISM = ${JSON.stringify(tourism, null, 2)}`,
    '',
    `export const INDUSTRI = ${JSON.stringify(industri, null, 2)}`,
    '',
    `export const DINAS = ${JSON.stringify(dinas, null, 2)}`,
    '',
    `export const MAP_SERVICES = ${JSON.stringify(mapServices, null, 2)}`,
    '',
    `export const MAP_WISATA = ${JSON.stringify(mapWisata, null, 2)}`,
    '',
    `export const MAP_INDUSTRI = ${JSON.stringify(mapIndustri, null, 2)}`,
    '',
    `export const MAP_DINAS = ${JSON.stringify(mapDinas, null, 2)}`,
    '',
    `export const PINS = ${JSON.stringify(pins, null, 2)}`,
    '',
  ]

  fs.writeFileSync(OUT_PATH, lines.join('\n'), 'utf-8')
  console.log(
    `Persisted src/data.js: STAGES=${stages.length}, SERVICES(CARDS)=${servicesRaw.length}, ` +
      `TOURISM=${tourism.length}, INDUSTRI=${industri.length}, DINAS=${dinas.length}, ` +
      `MAP_SERVICES=${mapServices.length}, MAP_WISATA=${mapWisata.length}, ` +
      `MAP_INDUSTRI=${mapIndustri.length}, MAP_DINAS=${mapDinas.length}, PINS=${pins.length}`,
  )
}

main().catch((err) => {
  console.error('Sync failed:', err.message)
  process.exit(1)
})
