// talkboard/src/components/Toast.jsx
import { useUiStore } from '../store/useUiStore'
import { IconAlert, IconCheck, IconInfo } from './Icons'

export default function ToastHost() {
  const toast = useUiStore((s) => s.toast)
  const hide = useUiStore((s) => s.hideToast)
  if (!toast) return null
  const Icon = toast.kind === 'error' ? IconAlert : toast.kind === 'success' ? IconCheck : IconInfo
  return (
    <div className={`toast toast--${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>
      <Icon size={20} />
      <span className="toast__text">{toast.message}</span>
      {toast.actionLabel && (
        <button type="button" className="toast__action" onClick={() => { toast.onAction?.(); hide() }}>
          {toast.actionLabel}
        </button>
      )}
    </div>
  )
}
