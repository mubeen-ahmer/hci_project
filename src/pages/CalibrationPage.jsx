// talkboard/src/pages/CalibrationPage.jsx
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import Button from '../components/Button'
import Notice from '../components/Notice'
import { scoreCalibration, TARGET_COUNT, TARGET_POSITIONS } from '../lib/calibration'
import { useAuthStore } from '../store/useAuthStore'
import { useUiStore } from '../store/useUiStore'
import * as api from '../lib/api'

const FIRST_DELAY = 900
const NEXT_DELAY = 350

export default function CalibrationPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const fromSettings = params.get('from') === 'settings'
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const guest = useAuthStore((s) => s.guest)
  const showToast = useUiStore((s) => s.showToast)

  const [step, setStep] = useState(0)
  const [run, setRun] = useState(0)
  const [showing, setShowing] = useState(false)
  const [taps, setTaps] = useState([])
  const [misses, setMisses] = useState(0)
  const [result, setResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const shownAt = useRef(0)

  useEffect(() => {
    if (step >= TARGET_COUNT) return
    const id = setTimeout(() => {
      shownAt.current = performance.now()
      setShowing(true)
    }, step === 0 ? FIRST_DELAY : NEXT_DELAY)
    return () => clearTimeout(id)
  }, [step, run])

  useEffect(() => {
    if (taps.length === TARGET_COUNT) setResult(scoreCalibration({ taps, misses }))
  }, [taps, misses])

  function hit() {
    if (!showing) return
    setTaps((list) => [...list, { ms: performance.now() - shownAt.current }])
    setShowing(false)
    setStep((s) => s + 1)
  }

  function missTap() {
    if (showing && !result) setMisses((m) => m + 1)
  }

  function repeat() {
    setStep(0)
    setShowing(false)
    setTaps([])
    setMisses(0)
    setResult(null)
    setRun((r) => r + 1)
  }

  async function accept() {
    setSaving(true)
    const res = await updateProfile({ buttonScale: result.scale, setupComplete: true })
    if (!guest) api.saveCalibration(result).catch(() => {})
    setSaving(false)
    if (!res.synced) showToast(t('states.savedLocal'), { kind: 'info' })
    navigate(fromSettings ? '/caregiver/settings' : '/board', { replace: true })
  }

  const position = showing ? TARGET_POSITIONS[step] : null

  return (
    <Screen title={t('calibration.title')} role={fromSettings ? undefined : t('setup.step', { n: 4 })}
      onBack={() => navigate(fromSettings ? '/caregiver/settings' : '/setup/profile')}
      footer={
        <div className="footer-actions">
          <Button variant="secondary" onClick={repeat}>{t('calibration.repeat')}</Button>
          <Button disabled={!result} loading={saving} onClick={accept}>{t('calibration.accept')}</Button>
        </div>
      }>
      <p className="cal-instruction">{t('calibration.instruction')}</p>
      <p className="cal-progress" aria-live="polite">{t('calibration.progress', { done: taps.length, total: TARGET_COUNT })}</p>
      <div className="cal-area" onPointerDown={missTap}>
        {position && (
          <button type="button" className="cal-target"
            style={{ left: `${position[0]}%`, top: `${position[1]}%` }}
            aria-label={t('calibration.target', { n: step + 1 })}
            onPointerDown={(e) => { e.stopPropagation(); hit() }}
            onClick={(e) => { if (e.detail === 0) hit() }} />
        )}
      </div>
      <p className="cal-note">{t('calibration.how')}</p>
      {result && (
        <Notice kind="success" title={t('calibration.accuracy', { value: result.accuracy })}>
          {t('calibration.size', { level: t(`calibration.levels.${result.level}`) })}
        </Notice>
      )}
    </Screen>
  )
}