// talkboard/src/components/Notice.jsx
import { IconAlert, IconCheck, IconInfo } from './Icons'

export default function Notice({ kind = 'info', title, children }) {
  const Icon = kind === 'error' ? IconAlert : kind === 'success' ? IconCheck : IconInfo
  return (
    <div className={`notice notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon size={22} />
      <div>
        {title && <p className="notice__title">{title}</p>}
        {children && <p className="notice__text">{children}</p>}
      </div>
    </div>
  )
}
