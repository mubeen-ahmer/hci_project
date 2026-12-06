// talkboard/src/components/LoginRequired.jsx
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import StateBlock from './StateBlock'

// Shown in guest mode on features that need an account.
export default function LoginRequired({ text }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <StateBlock title={t('guest.loginTitle')} text={text}
      actionLabel={t('auth.submitIn')} onAction={() => navigate('/auth')} />
  )
}