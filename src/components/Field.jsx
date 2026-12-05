// talkboard/src/components/Field.jsx
import { useId } from 'react'
import { IconAlert, IconChevronDown } from './Icons'

export default function Field({ label, error, help, as = 'input', trailing, children, ...rest }) {
  const id = useId()
  const errId = `${id}-err`
  const common = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errId : undefined,
    ...rest,
  }
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      <div className="field__wrap">
        {as === 'select' ? (
          <select {...common} className="field__input field__select">{children}</select>
        ) : (
          <input {...common} className={`field__input${trailing ? ' field__input--trail' : ''}`} />
        )}
        {as === 'select' && <IconChevronDown className="field__icon" />}
        {trailing}
      </div>
      {error && <p className="field__error" id={errId} role="alert"><IconAlert size={16} />{error}</p>}
      {help && !error && <p className="field__help">{help}</p>}
    </div>
  )
}
