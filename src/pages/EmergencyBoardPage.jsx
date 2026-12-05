// talkboard/src/pages/EmergencyBoardPage.jsx
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import SymbolIcon from '../components/SymbolIcon'
import { EMERGENCY } from '../lib/emergency'
import { useEmergency } from '../hooks/useSpeak'

export default function EmergencyBoardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { say, pressed, lang } = useEmergency()
  return (
    <Screen title={t('emergency.board')} role={t('emergency.boardHint')} onBack={() => navigate('/board')}>
      <div className="emg-grid">
        {EMERGENCY.map((item) => (
          <button key={item.key} type="button" className={`emg-btn${pressed === item.key ? ' emg-btn--pressed' : ''}`} onClick={() => say(item)}>
            <SymbolIcon name={item.icon} size={30} />
            <span>{lang === 'ur' ? item.labelUr : item.labelEn}</span>
          </button>
        ))}
      </div>
    </Screen>
  )
}
