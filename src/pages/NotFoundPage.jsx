// talkboard/src/pages/NotFoundPage.jsx
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import StateBlock from '../components/StateBlock'

export default function NotFoundPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <div className="screen">
      <StateBlock kind="empty" title={t('states.notFoundTitle')} text={t('states.notFoundText')}
        actionLabel={t('states.goBoard')} onAction={() => navigate('/')} />
    </div>
  )
}
