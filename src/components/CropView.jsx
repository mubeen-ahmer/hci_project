// talkboard/src/components/CropView.jsx
// Square crop: drag to move, pinch / slider / wheel to zoom. Exports a 400x400 JPEG.
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from './Button'

const S = 300
const OUT = 400

export default function CropView({ src, onDone }) {
  const { t } = useTranslation()
  const imgRef = useRef(null)
  const [nat, setNat] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const zoomRef = useRef(1)
  const pointers = useRef(new Map())
  const pinch = useRef(null)
  const [busy, setBusy] = useState(false)

  const base = nat ? Math.max(S / nat.w, S / nat.h) : 1
  const dw = nat ? nat.w * base * zoom : 0
  const dh = nat ? nat.h * base * zoom : 0

  const clamp = (p, z) => {
    if (!nat) return p
    const mx = Math.max(0, (nat.w * base * z - S) / 2)
    const my = Math.max(0, (nat.h * base * z - S) / 2)
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) }
  }
  const applyZoom = (z) => {
    const next = Math.min(4, Math.max(1, z))
    zoomRef.current = next
    setZoom(next)
    setPos((p) => clamp(p, next))
  }

  const onDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: zoomRef.current }
    }
  }
  const onMove = (e) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      applyZoom(pinch.current.zoom * (dist / pinch.current.dist))
    } else if (pointers.current.size === 1) {
      const dx = e.clientX - prev.x
      const dy = e.clientY - prev.y
      setPos((p) => clamp({ x: p.x + dx, y: p.y + dy }, zoomRef.current))
    }
  }
  const onUp = (e) => {
    pointers.current.delete(e.pointerId)
    pinch.current = null
  }

  async function useThisPhoto() {
    if (!nat || !imgRef.current) return
    setBusy(true)
    const canvas = document.createElement('canvas')
    canvas.width = OUT
    canvas.height = OUT
    const ctx = canvas.getContext('2d')
    const k = OUT / S
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, OUT, OUT)
    ctx.drawImage(imgRef.current, (S / 2 + pos.x - dw / 2) * k, (S / 2 + pos.y - dh / 2) * k, dw * k, dh * k)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    onDone({ blob, dataUrl: canvas.toDataURL('image/jpeg', 0.85) })
  }

  return (
    <div className="crop">
      <p className="crop__hint">{t('add.cropHint')}</p>
      <div className="crop-box" style={{ width: S, height: S }} onPointerDown={onDown} onPointerMove={onMove}
        onPointerUp={onUp} onPointerCancel={onUp} onWheel={(e) => applyZoom(zoomRef.current - e.deltaY * 0.002)}>
        <img ref={imgRef} src={src} alt="" draggable={false}
          onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          style={{ position: 'absolute', maxWidth: 'none', userSelect: 'none', pointerEvents: 'none',
            left: S / 2 + pos.x - dw / 2, top: S / 2 + pos.y - dh / 2, width: dw || 'auto', height: dh || 'auto' }} />
        <i className="crop-guide crop-guide--v" style={{ left: '33.33%' }} />
        <i className="crop-guide crop-guide--v" style={{ left: '66.66%' }} />
        <i className="crop-guide crop-guide--h" style={{ top: '33.33%' }} />
        <i className="crop-guide crop-guide--h" style={{ top: '66.66%' }} />
      </div>
      <label className="crop__zoom">
        <span>{t('add.zoom')}</span>
        <input type="range" min="1" max="4" step="0.01" value={zoom} onChange={(e) => applyZoom(Number(e.target.value))} />
      </label>
      <p className="crop__gesture">{t('add.cropGesture')}</p>
      <Button full loading={busy} disabled={!nat} onClick={useThisPhoto}>{t('add.usePhoto')}</Button>
    </div>
  )
}
