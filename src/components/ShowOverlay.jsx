// talkboard/src/components/ShowOverlay.jsx
import { useEffect } from 'react'
import { IconClose } from './Icons'

export default function ShowOverlay({ text, label, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="show-overlay" role="dialog" aria-modal="true" aria-label={label}>
      <button type="button" className="icon-btn show-overlay__close" onClick={onClose} aria-label={label}><IconClose /></button>
      <p className="show-overlay__text">{text}</p>
    </div>
  )
}