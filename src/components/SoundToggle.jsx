// talkboard/src/components/SoundToggle.jsx
import { useTranslation } from 'react-i18next'
import { useUiStore } from '../store/useUiStore'
import { IconSpeaker, IconSpeakerOff } from './Icons'

export default function SoundToggle() {
  const { t } = useTranslation()
  const muted = useUiStore((s) => s.muted)
  const toggleMuted = useUiStore((s) => s.toggleMuted)
  const Icon = muted ? IconSpeakerOff : IconSpeaker
  return (
    <button type="button" className={muted ? 'control control--muted' : 'control control--speak'} onClick={toggleMuted}>
      <Icon size={22} />{muted ? t('board.unmute') : t('board.mute')}
    </button>
  )
}