// talkboard/src/pages/CategoryPage.jsx
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CONTEXTS } from '../lib/defaultBoards'
import { useUiStore } from '../store/useUiStore'
import EmergencyBar from '../components/EmergencyBar'
import SymbolIcon from '../components/SymbolIcon'
import Button from '../components/Button'
import { IconBack, IconCheck } from '../components/Icons'

export default function CategoryPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ur' ? 'ur' : 'en'
  const navigate = useNavigate()
  const contextKey = useUiStore((s) => s.contextKey)
  const setContext = useUiStore((s) => s.setContext)
  const showToast = useUiStore((s) => s.showToast)

  function choose(c) {
    setContext(c.key)
    showToast(t('category.switched', { name: lang === 'ur' ? c.ur : c.en }), { kind: 'success' })
    navigate('/board')
  }

  return (
    <div className="screen board">
      <div className="topbar">
        <button type="button" className="back-btn" onClick={() => navigate('/board')}>
          <IconBack className="flip" size={20} />{t('common.back')}
        </button>
      </div>
      <main className="screen-body">
        <div className="stack" style={{ gap: 6 }}>
          <p className="overline">{t('category.overline')}</p>
          <h1 className="page-title">{t('category.title')}</h1>
          <p className="page-text">{t('category.subtitle')}</p>
        </div>
        <div className="cat-grid" role="radiogroup" aria-label={t('category.title')}>
          {CONTEXTS.map((c) => (
            <button key={c.key} type="button" role="radio" aria-checked={contextKey === c.key}
              className={`cat-card${contextKey === c.key ? ' cat-card--selected' : ''}`} onClick={() => choose(c)}>
              <span className="cat-card__check">{contextKey === c.key && <IconCheck size={16} />}</span>
              <span className="cat-card__tile"><SymbolIcon name={c.icon} size={28} /></span>
              <span className="cat-card__name">{lang === 'ur' ? c.ur : c.en}</span>
              <span className="cat-card__sub">{lang === 'ur' ? c.subUr : c.subEn}</span>
            </button>
          ))}
        </div>
        <Button variant="text" onClick={() => choose(CONTEXTS.find((c) => c.key === 'home'))}>{t('category.useHome')}</Button>
      </main>
      <EmergencyBar />
    </div>
  )
}
