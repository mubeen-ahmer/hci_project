// talkboard/src/pages/CaregiverPinPage.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import PinPad from '../components/PinPad'
import { IconAlert } from '../components/Icons'
import { selectUserId, useAuthStore } from '../store/useAuthStore'
import { useUiStore } from '../store/useUiStore'
import * as api from '../lib/api'
import { cache } from '../lib/cache'
import { hashPin } from '../lib/pin'
import { friendlyError, isNetworkError } from '../lib/errors'

export default function CaregiverPinPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const profile = useAuthStore((s) => s.profile)
  const userId = useAuthStore(selectUserId)
  const guest = useAuthStore((s) => s.guest)
  const markHasPin = useAuthStore((s) => s.markHasPin)
  const unlockPin = useUiStore((s) => s.unlockPin)

  const [mode, setMode] = useState(profile?.hasPin ? 'enter' : 'create')
  const [pin, setPin] = useState('')
  const [first, setFirst] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [fails, setFails] = useState(0)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!lockedUntil) return undefined
    const id = setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (n >= lockedUntil) { setLockedUntil(0); setError('') }
    }, 500)
    return () => clearInterval(id)
  }, [lockedUntil])

  const lockedSecs = Math.max(0, Math.ceil((lockedUntil - now) / 1000))
  const title = mode === 'enter' ? t('pin.enterTitle') : mode === 'create' ? t('pin.createTitle') : t('pin.confirmTitle')

  // Guests have no server: the PIN is checked on this device, with the same 5-tries / 30-second lock.
  async function verifyLocal() {
    if (cache.get(`pin:${userId}`) === (await hashPin(userId, pin))) {
      unlockPin()
      return
    }
    if (fails + 1 >= 5) {
      setFails(0)
      setLockedUntil(Date.now() + 30000)
      setNow(Date.now())
      setError(t('pin.locked', { s: 30 }))
    } else {
      setFails(fails + 1)
      setError(t('pin.wrong', { n: 4 - fails }))
    }
    setPin('')
  }

  async function verify() {
    if (guest) return verifyLocal()
    try {
      const r = await api.verifyPin(pin)
      if (r.ok) {
        const h = await hashPin(userId, pin)
        if (h) cache.set(`pin:${userId}`, h)
        unlockPin()
        return
      }
      if (r.locked_seconds > 0) {
        setLockedUntil(Date.now() + r.locked_seconds * 1000)
        setNow(Date.now())
        setError(t('pin.locked', { s: r.locked_seconds }))
      } else {
        setError(t('pin.wrong', { n: r.attempts_left }))
      }
      setPin('')
    } catch (err) {
      if (!isNetworkError(err)) throw err
      const stored = cache.get(`pin:${userId}`)
      if (!stored) { setError(t('pin.needOnlineUnlock')); setPin(''); return }
      if (stored === (await hashPin(userId, pin))) unlockPin()
      else { setError(t('pin.wrongOffline')); setPin('') }
    }
  }

  async function submit() {
    if (pin.length !== 4 || busy || lockedSecs > 0) return
    setBusy(true)
    setError('')
    try {
      if (mode === 'create') {
        setFirst(pin); setPin(''); setMode('confirm')
      } else if (mode === 'confirm') {
        if (pin !== first) {
          setError(t('pin.mismatch')); setPin(''); setFirst(''); setMode('create')
        } else {
          if (!guest) await api.setPin(pin)
          markHasPin()
          const h = await hashPin(userId, pin)
          if (h) cache.set(`pin:${userId}`, h)
          unlockPin()
        }
      } else {
        await verify()
      }
    } catch (err) {
      setError(friendlyError(err).message)
      setPin('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen title={title} role={t('common.caregiver')} onBack={() => navigate('/board')}>
      <div className="stack pin-page">
        <p className="pin-hint">{t('pin.hint')}</p>
        <PinPad value={pin} disabled={busy || lockedSecs > 0}
          onDigit={(d) => setPin((p) => (p.length < 4 ? p + d : p))} onDelete={() => setPin((p) => p.slice(0, -1))} onSubmit={submit} />
        <div aria-live="polite" style={{ minHeight: 24 }}>
          {lockedSecs > 0 ? (
            <p className="field__error"><IconAlert size={16} />{t('pin.locked', { s: lockedSecs })}</p>
          ) : error ? (
            <p className="field__error" role="alert"><IconAlert size={16} />{error}</p>
          ) : null}
        </div>
      </div>
    </Screen>
  )
}