import { useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'snapgent-debug-panel-pos'

function loadPos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const p = JSON.parse(raw)
    if (typeof p?.x === 'number' && typeof p?.y === 'number') return p
  } catch {}
  return null
}

/*
 * Floating debug panel (50% transparent, draggable, position persisted).
 * Visibility is controlled by the parent (only rendered during a debug session).
 * The checkbox toggles the debug2 overlay (labels + outlines):
 *   checked   -> show debug2 overlay
 *   unchecked -> hide debug2 overlay (no hover/outline mode activated)
 */
export default function DebugPanel({ checked, setChecked }) {
  const [pos, setPos] = useState(() => loadPos() || { x: 8, y: 8 })
  const dragRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pos))
    } catch {}
  }, [pos])

  // Keep the panel within the viewport if it was persisted off-screen
  useEffect(() => {
    setPos((p) => {
      const maxX = Math.max(0, window.innerWidth - 40)
      const maxY = Math.max(0, window.innerHeight - 40)
      return {
        x: Math.min(Math.max(0, p.x), maxX),
        y: Math.min(Math.max(0, p.y), maxY),
      }
    })
  }, [])

  const onPointerDown = (e) => {
    if (e.target.closest('input, label')) return
    e.preventDefault()
    const startX = e.clientX
    const startY = e.clientY
    const originX = pos.x
    const originY = pos.y
    dragRef.current = { startX, startY, originX, originY }

    const onMove = (ev) => {
      const d = dragRef.current
      if (!d) return
      const nx = d.originX + (ev.clientX - d.startX)
      const ny = d.originY + (ev.clientY - d.startY)
      const maxX = Math.max(0, window.innerWidth - 40)
      const maxY = Math.max(0, window.innerHeight - 40)
      setPos({
        x: Math.min(Math.max(0, nx), maxX),
        y: Math.min(Math.max(0, ny), maxY),
      })
    }
    const onUp = () => {
      dragRef.current = null
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <div
      className="debug-panel"
      role="region"
      aria-label="Debug panel"
      style={{ left: pos.x, top: pos.y }}
    >
      <div
        className="debug-panel__title"
        onPointerDown={onPointerDown}
        title="Drag to move"
      >
        Debug
      </div>
      <label className="debug-panel__row">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
        <span>debug2 overlay</span>
      </label>
    </div>
  )
}
