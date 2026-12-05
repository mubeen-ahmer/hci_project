// talkboard/src/components/Button.jsx
export default function Button({ variant = 'primary', full, loading, icon, children, className = '', disabled, ...rest }) {
  const cls = ['btn', `btn--${variant}`, full && 'btn--full', className].filter(Boolean).join(' ')
  return (
    <button type="button" className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  )
}
