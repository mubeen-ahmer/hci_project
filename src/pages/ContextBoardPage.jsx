// talkboard/src/pages/ContextBoardPage.jsx
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useBoardStore } from '../store/useBoardStore'
import { useMessageStore } from '../store/useMessageStore'
import { useSpeak } from '../hooks/useSpeak'
import SymbolCard from '../components/SymbolCard'
import EmergencyBar from '../components/EmergencyBar'
import SoundToggle from '../components/SoundToggle'
import ShowOverlay from '../components/ShowOverlay'
import StateBlock from '../components/StateBlock'
import { IconBack, IconEye } from '../components/Icons'
import { boardName } from '../lib/boardText'

export default function ContextBoardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { boardKey } = useParams()
  const { speakMessage, lang } = useSpeak()
  const boards = useBoardStore((s) => s.boards)
  const status = useBoardStore((s) => s.status)
  const words = useMessageStore((s) => s.words)
  const pendingGroup = useMessageStore((s) => s.pendingGroup)
  const chooseFromSub = useMessageStore((s) => s.chooseFromSub)
  const [showOpen, setShowOpen] = useState(false)

  const board = boards.find((b) => b.key === boardKey)
  const text = words.map((w) => w.text).join(' ')
  const chosenId = pendingGroup ? words.find((w) => w.group === pendingGroup)?.symbolId : null

  if (status !== 'ready') return <div className="screen"><StateBlock kind="loading" title={t('common.loading')} /></div>
  if (!board) {
    return (
      <div className="screen">
        <StateBlock kind="error" title={t('sub.missingTitle')} text={t('sub.missingText')}
          actionLabel={t('common.back')} onAction={() => navigate('/board')} />
      </div>
    )
  }

  return (
    <div className="screen board">
      <div className="topbar">
        <button type="button" className="back-btn" onClick={() => navigate('/board')}>
          <IconBack className="flip" size={20} />{t('common.back')}
        </button>
        <div className="topbar__actions">
          <button type="button" className="control" aria-pressed={showOpen} disabled={!words.length} onClick={() => setShowOpen(true)}>
            <IconEye size={22} />{t('board.show')}
          </button>
          <SoundToggle />
        </div>
      </div>
      <div className="current-message">
        <p className="overline">{t('board.yourMessage')}</p>
        <p className="current-message__text" aria-live="polite">{text || t('board.emptyMessage')}</p>
      </div>
      <div className="board-scroll">
        <div className="section-head">
          <h2>{t(`sub.prompt.${board.key}`, { defaultValue: boardName(board, lang) })}</h2>
          <span className="caption">{t('board.choices', { n: board.symbols.length })}</span>
        </div>
        <div className="symbol-grid">
          {board.symbols.map((s) => (
            <SymbolCard key={s.id} symbol={s} lang={lang} selected={chosenId === s.id} onClick={() => { chooseFromSub(s, lang); speakMessage() }} />
          ))}
        </div>
      </div>
      <EmergencyBar />
      {showOpen && <ShowOverlay text={text} label={t('board.showClose')} onClose={() => setShowOpen(false)} />}
    </div>
  )
}