// talkboard/src/lib/speech.js
// Thin wrapper around the browser's Web Speech API (speechSynthesis).
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null

export const speechSupported = () => Boolean(synth) && 'SpeechSynthesisUtterance' in window

export function loadVoices(timeout = 1500) {
  return new Promise((resolve) => {
    if (!speechSupported()) return resolve([])
    const now = synth.getVoices()
    if (now.length) return resolve(now)
    let done = false
    const finish = () => {
      if (done) return
      done = true
      synth.removeEventListener('voiceschanged', finish)
      resolve(synth.getVoices())
    }
    synth.addEventListener('voiceschanged', finish)
    setTimeout(finish, timeout)
  })
}

export async function findVoice(lang) {
  const voices = await loadVoices()
  const code = lang === 'ur' ? 'ur' : 'en'
  return voices.find((v) => v.lang.toLowerCase().startsWith(code)) || null
}

// Resolves to: 'ok' | 'no-support' | 'no-voice' | 'interrupted' | 'error'
export async function speakText(text, lang) {
  if (!speechSupported()) return 'no-support'
  const voice = await findVoice(lang)
  if (!voice) return 'no-voice'
  synth.cancel()
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = 0.95
    u.onend = () => resolve('ok')
    u.onerror = (e) => resolve(e.error === 'interrupted' || e.error === 'canceled' ? 'interrupted' : 'error')
    synth.speak(u)
  })
}

export function stopSpeaking() {
  if (speechSupported()) synth.cancel()
}
