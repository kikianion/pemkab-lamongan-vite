import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PORT = Number(process.argv[2] || process.env.DASHBOARD_PORT || 4175)
const TASKS_PATH = path.join(ROOT, 'TASKS.md')
const NBX_PATH = path.join(ROOT, 'board.nbx')

const ALLOWED_FILES = new Map([
  ['/', { file: 'dashboard.html', type: 'text/html; charset=utf-8' }],
  ['/dashboard.html', { file: 'dashboard.html', type: 'text/html; charset=utf-8' }],
  ['/SPEC.md', { file: 'SPEC.md', type: 'text/markdown; charset=utf-8' }],
  ['/TASKS.md', { file: 'TASKS.md', type: 'text/markdown; charset=utf-8' }],
  ['/board.nbx', { file: 'board.nbx', type: 'application/json; charset=utf-8' }],
])

const clients = new Set()
let boardRevision = 1
const BOARD_ID = 1733500000000

function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
  for (const res of clients) {
    try {
      res.write(payload)
    } catch {
      clients.delete(res)
    }
  }
}

function parseTasksMd(md) {
  const lines = md.split(/\r?\n/)
  const sections = []
  let current = null
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const h2 = line.match(/^##\s+(.+)$/)
    if (h2) {
      current = { title: h2[1].trim(), tasks: [] }
      sections.push(current)
      continue
    }
    const cb = line.match(/^\s*-\s+\[([ xX])\]\s+(.+)$/)
    if (cb) {
      if (!current) {
        current = { title: 'General', tasks: [] }
        sections.push(current)
      }
      let raw = cb[2].trim()
      const dateMatch = raw.match(/\s*\[added:\s*(\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?)\]\s*$/i)
      const added = dateMatch ? dateMatch[1].trim() : null
      if (dateMatch) raw = raw.slice(0, dateMatch.index).trim()
      const specMatch = raw.match(/\s*\[spec:\s*([^\]]+)\]\s*$/i)
      const spec = specMatch ? specMatch[1].trim() : null
      if (specMatch) raw = raw.slice(0, specMatch.index).trim()
      current.tasks.push({
        done: cb[1].toLowerCase() === 'x',
        text: raw,
        spec,
        added,
        section: current.title,
      })
    }
  }
  return sections.filter((s) => s.tasks.length > 0)
}

// Convert TASKS.md into official Nullboard .nbx JSON (format 20190412)
function buildNullboardJson(md) {
  const sections = parseTasksMd(md)
  const lists = []
  const doneNotes = []

  for (const sec of sections) {
    const pendingNotes = []
    for (const t of sec.tasks) {
      const metaParts = [t.spec ? `Spec: ${t.spec}` : '', t.added ? `Added: ${t.added}` : ''].filter(Boolean)
      if (t.done) {
        const meta = [sec.title, ...metaParts].join(' · ')
        doneNotes.push({ text: `${t.text}\n[${meta}]`, raw: false, min: false })
      } else {
        const metaLine = metaParts.join(' · ')
        pendingNotes.push({ text: metaLine ? `${t.text}\n${metaLine}` : t.text, raw: false, min: false })
      }
    }
    lists.push({ title: sec.title, notes: pendingNotes })
  }

  lists.push({ title: 'Done', notes: doneNotes })

  return {
    format: 20190412,
    id: BOARD_ID,
    revision: boardRevision++,
    title: 'pemkab-lamongan-vite',
    lists,
  }
}

function syncNullboardFile() {
  try {
    if (!fs.existsSync(TASKS_PATH)) return
    const md = fs.readFileSync(TASKS_PATH, 'utf-8')
    const nbx = buildNullboardJson(md)
    fs.writeFileSync(NBX_PATH, JSON.stringify(nbx, null, 2) + '\n', 'utf-8')
  } catch (err) {
    console.error('Failed to sync board.nbx:', err.message)
  }
}

// Initial board.nbx generation on startup
syncNullboardFile()

// Watch SPEC.md, TASKS.md, and dashboard.html for live agent-driven updates
let debounceTimer = null
for (const filename of ['SPEC.md', 'TASKS.md', 'dashboard.html']) {
  const fullPath = path.join(ROOT, filename)
  if (!fs.existsSync(fullPath)) continue
  try {
    fs.watch(fullPath, () => {
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => {
        if (filename === 'TASKS.md') syncNullboardFile()
        broadcast('change', { file: filename, ts: Date.now() })
      }, 150)
    })
  } catch {
    // Fallback: dashboard.html also polls when SSE watch isn't available
  }
}

const server = http.createServer((req, res) => {
  // Strictly read-only HTTP server: only agents editing TASKS.md / SPEC.md can update progress
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Method Not Allowed (read-only monitor; edit TASKS.md via agent)')
    return
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  const pathname = url.pathname

  if (pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    })
    res.write(`event: connected\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`)
    clients.add(res)
    const heartbeat = setInterval(() => {
      try { res.write(': ping\n\n') } catch { clearInterval(heartbeat) }
    }, 25000)
    req.on('close', () => {
      clearInterval(heartbeat)
      clients.delete(res)
    })
    return
  }

  const entry = ALLOWED_FILES.get(pathname)
  if (!entry) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Not Found')
    return
  }

  if (pathname === '/board.nbx') syncNullboardFile()

  const target = path.join(ROOT, entry.file)
  fs.readFile(target, (err, content) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end(`Failed to read ${entry.file}: ${err.message}`)
      return
    }
    const headers = {
      'Content-Type': entry.type,
      'Cache-Control': 'no-store',
    }
    if (pathname === '/board.nbx' && url.searchParams.get('download') === '1') {
      headers['Content-Disposition'] = 'attachment; filename="pemkab-lamongan-vite.nbx"'
    }
    res.writeHead(200, headers)
    res.end(content)
  })
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Read-Only Spec & Nullboard Monitor running at http://localhost:${PORT}`)
  console.log(`Nullboard export endpoint: http://localhost:${PORT}/board.nbx`)
  console.log(`Watching SPEC.md, TASKS.md, and dashboard.html for live agent updates...`)
})
