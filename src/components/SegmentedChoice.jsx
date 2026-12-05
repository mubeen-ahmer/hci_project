// talkboard/src/components/SegmentedChoice.jsx
import { IconCheck } from './Icons'

export default function SegmentedChoice({ label, options, value, onChange }) {
  return (
    <div className="choice-group" role="radiogroup" aria-label={label}>
      <p className="choice-group__label">{label}</p>
      <div className="choice-row">
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value}
            className="choice" onClick={() => onChange(o.value)}>
            {value === o.value && <IconCheck size={18} />}
            <span>{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
