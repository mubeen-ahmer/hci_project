// talkboard/src/components/OfflineBanner.jsx
import { useTranslation } from 'react-i18next'
import { useUiStore } from '../store/useUiStore'
import { IconWifiOff } from './Icons'

export default function OfflineBanner() {
  const { t } = useTranslation()
  const online = useUiStore((s) => s.online)
  if (online) return null
  return (
    <div className="offline-banner" role="status">
      <IconWifiOff size={18} />
      <span>{t('states.offlineBanner')}</span>
    </div>
  )
}
