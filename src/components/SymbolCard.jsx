// talkboard/src/components/SymbolCard.jsx
import { useState } from 'react'
import SymbolIcon from './SymbolIcon'
import { symbolLabel, symbolPhrase } from '../lib/boardText'

function Picture({ symbol, label }) {
  const [broken, setBroken] = useState(false)
  if (symbol.image && !broken) {
    return <img src={symbol.image} alt="" onError={() => setBroken(true)} />
  }
  if (symbol.imagePath || symbol.image) return <span className="symbol__letter">{label.slice(0, 1)}</span>
  return <SymbolIcon name={symbol.icon} size={34} />
}

export default function SymbolCard({ symbol, lang, selected, onClick, interactive = true }) {
  const label = symbolLabel(symbol, lang)
  const caption = symbolPhrase(symbol, lang)
  const cls = `symbol${selected ? ' symbol--selected' : ''}${interactive ? '' : ' symbol--static'}`
  const inner = (
    <>
      <span className="symbol__label">{label}</span>
      <span className="symbol__tile"><Picture symbol={symbol} label={label} /></span>
      {caption && caption !== label && <span className="symbol__caption">{caption}</span>}
    </>
  )
  if (!interactive) return <div className={cls}>{inner}</div>
  return (
    <button type="button" className={cls} aria-pressed={selected || undefined} onClick={onClick}>{inner}</button>
  )
}
