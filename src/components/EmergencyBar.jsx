// talkboard/src/components/EmergencyBar.jsx
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { BAR_ITEMS } from '../lib/emergency'
import { useEmergency } from '../hooks/useSpeak'
import SymbolIcon from './SymbolIcon'

export default function EmergencyBar() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { say, pressed, lang } = useEmergency()
  return (
    <section className="emg-bar" aria-label={t('emergency.bar')}>
      <div className="emg-bar__head">
        <span>{t('emergency.bar')}</span>
        <span className="emg-bar__sub">{t('emergency.always')}</span>
      </div>
      <div className="emg-row">
        {BAR_ITEMS.map((item) => (
          <button key={item.key} type="button" className={`emg-btn${pressed === item.key ? ' emg-btn--pressed' : ''}`} onClick={() => say(item)}>
            <SymbolIcon name={item.icon} size={22} />
            <span>{lang === 'ur' ? item.labelUr : item.labelEn}</span>
          </button>
        ))}
        <button type="button" className="emg-btn" onClick={() => navigate('/emergency')}>
          <SymbolIcon name="dots" size={22} />
          <span>{t('emergency.more')}</span>
        </button>
      </div>
    </section>
  )
}
