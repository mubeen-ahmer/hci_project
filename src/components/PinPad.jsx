// talkboard/src/components/PinPad.jsx
import { useTranslation } from 'react-i18next'
import { IconBackspace, IconCheck } from './Icons'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok']

export default function PinPad({ value, onDigit, onDelete, onSubmit, disabled }) {
  const { t } = useTranslation()
  return (
    <div className="pin">
      <div className="pin-dots" role="img" aria-label={t('pin.entered', { n: value.length })}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="pin-dot">{value.length > i && <i />}</span>
        ))}
      </div>
      <div className="pin-grid" dir="ltr">
        {KEYS.map((k) => {
          if (k === 'del') {
            return (
              <button key={k} type="button" className="pin-key" aria-label={t('pin.delete')}
                onClick={onDelete} disabled={disabled || !value.length}><IconBackspace size={28} /></button>
            )
          }
          if (k === 'ok') {
            return (
              <button key={k} type="button" className="pin-key pin-key--confirm" aria-label={t('pin.confirm')}
                onClick={onSubmit} disabled={disabled || value.length !== 4}><IconCheck size={30} /></button>
            )
          }
          return (
            <button key={k} type="button" className="pin-key" onClick={() => onDigit(k)}
              disabled={disabled || value.length >= 4} aria-label={t('pin.digit', { n: k })}>{k}</button>
          )
        })}
      </div>
    </div>
  )
}
