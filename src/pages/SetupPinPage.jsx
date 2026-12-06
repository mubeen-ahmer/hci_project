// talkboard/src/pages/SetupPinPage.jsx
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import PinPad from '../components/PinPad'
import { IconAlert } from '../components/Icons'
import { selectUserId, useAuthStore } from '../store/useAuthStore'
import * as api from '../lib/api'
import { cache } from '../lib/cache'
import { hashPin } from '../lib/pin'
import { friendlyError } from '../lib/errors'

export default function SetupPinPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const hasPin = useAuthStore((s) => s.profile?.hasPin)
  const userId = useAuthStore(selectUserId)
  const guest = useAuthStore((s) => s.guest)
  const markHasPin = useAuthStore((s) => s.markHasPin)

  const [mode, setMode] = useState('create')
  const [pin, setPin] = useState('')
  const [first, setFirst] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (hasPin) return <Navigate to="/setup/calibration" replace />

  async function submit() {
    if (pin.length !== 4 || busy) return
    setError('')
    if (mode === 'create') {
      setFirst(pin)
      setPin('')
      setMode('confirm')
      return
    }
    if (pin !== first) {
      setError(t('pin.mismatch'))
      setPin('')
      setFirst('')
      setMode('create')
      return
    }
    setBusy(true)
    try {
      if (!guest) await api.setPin(pin)
      const h = await hashPin(userId, pin)
      if (h) cache.set(`pin:${userId}`, h)
      markHasPin()
    } catch (err) {
      setError(friendlyError(err).message)
      setPin('')
      setBusy(false)
    }
  }

  return (
    <Screen title={mode === 'create' ? t('pin.createTitle') : t('pin.confirmTitle')} role={t('setup.step', { n: 3 })}
      onBack={() => navigate('/setup/profile')}>
      <div className="stack pin-page">
        <p className="pin-hint">{t('pin.hint')}</p>
        <PinPad value={pin} disabled={busy}
          onDigit={(d) => setPin((p) => (p.length < 4 ? p + d : p))} onDelete={() => setPin((p) => p.slice(0, -1))} onSubmit={submit} />
        <div aria-live="polite" style={{ minHeight: 24 }}>
          {error ? <p className="field__error" role="alert"><IconAlert size={16} />{error}</p> : null}
        </div>
      </div>
    </Screen>
  )
}