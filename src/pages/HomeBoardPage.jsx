// talkboard/src/pages/HomeBoardPage.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useBoardStore } from '../store/useBoardStore'
import { useMessageStore } from '../store/useMessageStore'
import { useUiStore } from '../store/useUiStore'
import { useSpeak } from '../hooks/useSpeak'
import SentenceStrip from '../components/SentenceStrip'
import SymbolCard from '../components/SymbolCard'
import EmergencyBar from '../components/EmergencyBar'
import StateBlock from '../components/StateBlock'
import { IconClose, IconEye, IconSettings, IconSpeaker } from '../components/Icons'
import { boardName } from '../lib/boardText'

function ShowOverlay({ text, label, onClose }) {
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

export default function HomeBoardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { speak, speaking, lang } = useSpeak()
  const boards = useBoardStore((s) => s.boards)
  const status = useBoardStore((s) => s.status)
  const contextKey = useUiStore((s) => s.contextKey)
  const showToast = useUiStore((s) => s.showToast)
  const words = useMessageStore((s) => s.words)
  const addSymbol = useMessageStore((s) => s.addSymbol)
  const removeLast = useMessageStore((s) => s.removeLast)
  const clear = useMessageStore((s) => s.clear)
  const setWords = useMessageStore((s) => s.setWords)
  const reorder = useMessageStore((s) => s.reorder)
  const [showOpen, setShowOpen] = useState(false)

  const board = boards.find((b) => b.kind === 'main' && b.context === contextKey) || boards.find((b) => b.kind === 'main')
  const text = words.map((w) => w.text).join(' ')
  const lastSymbolId = words.length ? words[words.length - 1].symbolId : null

  if (status !== 'ready' || !board) {
    return <div className="screen"><StateBlock kind="loading" title={t('common.loading')} /></div>
  }

  function onSymbol(symbol) {
    addSymbol(symbol, lang, { pending: Boolean(symbol.opensBoard) })
    if (symbol.opensBoard) navigate(`/board/${symbol.opensBoard}`)
  }

  function onSpeak() {
    const groups = [...new Map(words.map((w) => [w.group, w])).values()]
    speak(text, groups.map((w) => ({ labelEn: w.labelEn, labelUr: w.labelUr })))
  }

  function onClear() {
    const previous = words
    clear()
    showToast(t('board.cleared'), { actionLabel: t('board.undo'), onAction: () => setWords(previous) })
  }

  return (
    <div className="screen board">
      <div className="board-top">
        <div className="controls">
          <button type="button" className="control" onClick={() => navigate('/categories')}>{t('board.context')}</button>
          <button type="button" className="control" aria-pressed={showOpen} disabled={!words.length} onClick={() => setShowOpen(true)}>
            <IconEye size={22} />{t('board.show')}
          </button>
          <button type="button" className="control control--speak" disabled={!words.length || speaking}
            aria-busy={speaking || undefined} onClick={onSpeak}>
            <IconSpeaker size={22} />{speaking ? t('board.speaking') : t('board.speak')}
          </button>
          <button type="button" className="control control--settings" onClick={() => navigate('/caregiver')} aria-label={t('board.caregiverArea')}>
            <IconSettings size={26} /><span>{t('board.settings')}</span>
          </button>
        </div>
        <SentenceStrip words={words} onClear={onClear} onRemoveLast={removeLast} onReorder={reorder} />
      </div>
      <div className="board-scroll">
        <div className="section-head">
          <h2>{boardName(board, lang)}</h2>
          <span className="caption">{t('board.choices', { n: board.symbols.length })}</span>
        </div>
        {board.symbols.length ? (
          <div className="symbol-grid">
            {board.symbols.map((s) => (
              <SymbolCard key={s.id} symbol={s} lang={lang} selected={lastSymbolId === s.id} onClick={() => onSymbol(s)} />
            ))}
          </div>
        ) : (
          <StateBlock kind="empty" title={t('board.emptyBoardTitle')} text={t('board.emptyBoardText')}
            actionLabel={t('board.openCaregiver')} onAction={() => navigate('/caregiver')} />
        )}
      </div>
      <EmergencyBar />
      {showOpen && <ShowOverlay text={text} label={t('board.showClose')} onClose={() => setShowOpen(false)} />}
    </div>
  )
}
