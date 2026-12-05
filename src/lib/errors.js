// talkboard/src/lib/errors.js
import i18n from '../i18n'

export function isNetworkError(err) {
  const msg = String(err?.message || err || '').toLowerCase()
  return (
    (typeof navigator !== 'undefined' && navigator.onLine === false) ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('load failed')
  )
}

// Turns any error into plain words that say what happened and what to do next.
export function friendlyError(err) {
  const t = i18n.t.bind(i18n)
  if (isNetworkError(err)) return { kind: 'offline', message: t('errors.offline') }
  const msg = String(err?.message || '').toLowerCase()
  if (msg.includes('invalid login')) return { kind: 'auth', message: t('errors.invalidLogin') }
  if (msg.includes('already registered')) return { kind: 'auth', message: t('errors.emailTaken') }
  if (msg.includes('password should be') || msg.includes('weak password')) return { kind: 'auth', message: t('errors.weakPassword') }
  if (msg.includes('email not confirmed')) return { kind: 'auth', message: t('errors.emailNotConfirmed') }
  if (msg.includes('rate limit') || err?.status === 429) return { kind: 'auth', message: t('errors.rateLimit') }
  if (msg.includes('board_limit') || msg.includes('symbol_limit')) return { kind: 'validation', message: t('errors.limit') }
  if (msg.includes('not_signed_in') || msg.includes('jwt') || err?.status === 401) return { kind: 'session', message: t('states.sessionText') }
  return { kind: 'server', message: t('errors.server') }
}
