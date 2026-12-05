// talkboard/src/components/StateBlock.jsx
// One component for loading, empty, error and offline states so they all look and behave the same.
import Button from './Button'
import { IconAlert, IconInfo, IconWifiOff } from './Icons'

export default function StateBlock({ kind = 'empty', title, text, actionLabel, onAction, secondaryLabel, onSecondary }) {
  const Icon = kind === 'error' ? IconAlert : kind === 'offline' ? IconWifiOff : IconInfo
  return (
    <div className="state" role={kind === 'error' || kind === 'offline' ? 'alert' : 'status'}>
      {kind === 'loading' ? (
        <span className="spinner spinner--big" aria-hidden="true" />
      ) : (
        <span className={`state__icon state__icon--${kind}`}><Icon size={28} /></span>
      )}
      {title && <h2 className="state__title">{title}</h2>}
      {text && <p className="state__text">{text}</p>}
      {actionLabel && <Button full onClick={onAction}>{actionLabel}</Button>}
      {secondaryLabel && <Button variant="secondary" full onClick={onSecondary}>{secondaryLabel}</Button>}
    </div>
  )
}
