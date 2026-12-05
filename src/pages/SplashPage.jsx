// talkboard/src/pages/SplashPage.jsx
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Button from '../components/Button'
import { getNextRoute } from '../store/useAuthStore'

export default function SplashPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <div className="screen splash">
      <div className="splash__center">
        <div className="brand-badge" role="img" aria-label={t('common.appName')}>
          <span>Talk<br />Board</span>
        </div>
        <p className="splash__tag">{t('splash.tagline')}</p>
      </div>
      <Button full onClick={() => navigate(getNextRoute())}>{t('splash.start')}</Button>
    </div>
  )
}
