// talkboard/src/pages/SplashPage.jsx
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Button from '../components/Button'
import { getNextRoute, useAuthStore } from '../store/useAuthStore'

export default function SplashPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const signedIn = useAuthStore((s) => Boolean(s.session || s.guest))
  const startGuest = useAuthStore((s) => s.startGuest)
  return (
    <div className="screen splash">
      <div className="splash__center">
        <div className="brand-badge" role="img" aria-label={t('common.appName')}>
          <span>Talk<br />Board</span>
        </div>
        <p className="splash__tag">{t('splash.tagline')}</p>
      </div>
      <div className="stack">
        <Button full onClick={() => navigate(getNextRoute())}>{t('splash.start')}</Button>
        {!signedIn && (
          <Button full variant="secondary" onClick={() => { startGuest(); navigate(getNextRoute()) }}>{t('splash.guest')}</Button>
        )}
      </div>
    </div>
  )
}