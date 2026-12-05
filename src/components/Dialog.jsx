// talkboard/src/components/Dialog.jsx
import { useEffect, useRef } from 'react'
import { IconAlert, IconCheck, IconInfo, IconWifiOff } from './Icons'
import Button from './Button'

const ICONS = { info: IconInfo, success: IconCheck, error: IconAlert, warning: IconAlert, offline: IconWifiOff }

export default function Dialog({ open, kind = 'info', title, children, primary, secondary, onClose }) {
  const panel = useRef(null)
  const latest = useRef({})
  latest.current = { onClose, secondary }

  useEffect(() => {
    if (!open) return undefined
    panel.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') (latest.current.onClose || latest.current.secondary?.onClick)?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null
  const Icon = ICONS[kind] || IconInfo
  return (
    <div className="scrim" role="presentation">
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex={-1} ref={panel}>
        <span className={`dialog__icon dialog__icon--${kind}`}><Icon size={28} /></span>
        <h2 className="dialog__title" id="dialog-title">{title}</h2>
        {children && <div className="dialog__text">{children}</div>}
        <div className="dialog__actions">
          {primary && <Button variant={primary.variant || 'primary'} full loading={primary.loading} onClick={primary.onClick}>{primary.label}</Button>}
          {secondary && <Button variant="secondary" full onClick={secondary.onClick}>{secondary.label}</Button>}
        </div>
      </div>
    </div>
  )
}
