// talkboard/src/pages/AuthPage.jsx
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Field from '../components/Field'
import Button from '../components/Button'
import Notice from '../components/Notice'
import SegmentedChoice from '../components/SegmentedChoice'
import { getNextRoute, useAuthStore } from '../store/useAuthStore'
import { useUiStore } from '../store/useUiStore'
import { friendlyError } from '../lib/errors'

export default function AuthPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const session = useAuthStore((s) => s.session)
  const profile = useAuthStore((s) => s.profile)
  const signIn = useAuthStore((s) => s.signIn)
  const signUp = useAuthStore((s) => s.signUp)
  const setUiLang = useUiStore((s) => s.setUiLang)

  const [mode, setMode] = useState('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  if (session && profile) return <Navigate to={getNextRoute()} replace />

  function validate() {
    const e = {}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = t('auth.errEmail')
    if (password.length < 8) e.password = t('auth.errPw')
    if (mode === 'up' && confirm !== password) e.confirm = t('auth.errConfirm')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function submit(ev) {
    ev.preventDefault()
    setFormError('')
    setInfo('')
    if (!validate()) return
    setLoading(true)
    try {
      if (mode === 'in') {
        await signIn(email.trim(), password)
        navigate(getNextRoute(), { replace: true })
      } else {
        const result = await signUp(email.trim(), password)
        if (result.needsConfirm) {
          setInfo(t('auth.checkEmail'))
          setMode('in')
        } else {
          navigate(getNextRoute(), { replace: true })
        }
      }
    } catch (err) {
      setFormError(friendlyError(err).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="screen">
      <main className="screen-body">
        <div className="auth-lang">
          <button type="button" aria-pressed={i18n.language === 'en'} onClick={() => setUiLang('en')}>English</button>
          <button type="button" aria-pressed={i18n.language === 'ur'} onClick={() => setUiLang('ur')}>اردو</button>
        </div>
        <div className="stack">
          <h1 className="page-title">{mode === 'in' ? t('auth.titleIn') : t('auth.titleUp')}</h1>
          <p className="page-text">{mode === 'in' ? t('auth.hintIn') : t('auth.hintUp')}</p>
        </div>
        <SegmentedChoice label={t('auth.mode')} value={mode} onChange={(v) => { setMode(v); setErrors({}); setFormError('') }}
          options={[{ value: 'in', label: t('auth.signIn') }, { value: 'up', label: t('auth.signUp') }]} />
        <form className="auth-form" onSubmit={submit} noValidate>
          {info && <Notice kind="success" title={info} />}
          {formError && <Notice kind="error" title={formError} />}
          <Field label={t('auth.email')} type="email" autoComplete="email" inputMode="email" value={email}
            onChange={(e) => setEmail(e.target.value)} error={errors.email} />
          <Field label={t('auth.password')} type={showPw ? 'text' : 'password'} autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
            value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} help={mode === 'up' ? t('auth.pwHelp') : undefined}
            trailing={<button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)}>{showPw ? t('auth.hide') : t('auth.show')}</button>} />
          {mode === 'up' && (
            <Field label={t('auth.confirm')} type={showPw ? 'text' : 'password'} autoComplete="new-password" value={confirm}
              onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
          )}
          <Button full loading={loading} onClick={submit}>{mode === 'in' ? t('auth.submitIn') : t('auth.submitUp')}</Button>
        </form>
      </main>
    </div>
  )
}
