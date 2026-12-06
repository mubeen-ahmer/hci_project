// talkboard/src/hooks/useSpeak.js
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { speakText } from '../lib/speech'
import { queueUsage } from '../lib/usageQueue'
import { useUiStore } from '../store/useUiStore'
import { useMessageStore } from '../store/useMessageStore'

export function useSpeak() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ur' ? 'ur' : 'en'
  const showToast = useUiStore((s) => s.showToast)

  const speak = useCallback(
    async (text, events = []) => {
      if (!text) return false
      const result = await speakText(text, lang)
      if (result === 'ok') {
        if (events.length) queueUsage(events)
        return true
      }
      if (result === 'interrupted') return false
      const key =
        result === 'no-support' ? 'errors.noSpeech'
        : result === 'no-voice' ? (lang === 'ur' ? 'errors.noUrduVoice' : 'errors.noVoice')
        : 'errors.speakFailed'
      showToast(t(key), { kind: 'error' })
      return false
    },
    [lang, showToast, t],
  )

  // Speaks the whole message on the board, unless sound is muted.
  const speakMessage = useCallback(() => {
    if (useUiStore.getState().muted) return
    const { words } = useMessageStore.getState()
    const groups = [...new Map(words.map((w) => [w.group, w])).values()]
    speak(words.map((w) => w.text).join(' '), groups.map((w) => ({ labelEn: w.labelEn, labelUr: w.labelUr })))
  }, [speak])

  return { speak, speakMessage, lang }
}

// Emergency phrases: spoken at once, with a short on-screen confirmation.
export function useEmergency() {
  const { t } = useTranslation()
  const { speak, lang } = useSpeak()
  const showToast = useUiStore((s) => s.showToast)
  const [pressed, setPressed] = useState(null)

  const say = useCallback(
    async (item) => {
      setPressed(item.key)
      setTimeout(() => setPressed(null), 300)
      const phrase = lang === 'ur' ? item.phraseUr : item.phraseEn
      const ok = await speak(phrase, [{ labelEn: item.labelEn, labelUr: item.labelUr }])
      if (ok) showToast(t('emergency.said', { phrase }), { kind: 'info' })
    },
    [lang, speak, showToast, t],
  )

  return { say, pressed, lang }
}