// talkboard/src/pages/CalibrationPage.jsx
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import Button from '../components/Button'
import Notice from '../components/Notice'
import { IconCheck } from '../components/Icons'
import { scoreCalibration, TARGET_COUNT } from '../lib/calibration'
import { useAuthStore } from '../store/useAuthStore'
import { useUiStore } from '../store/useUiStore'
import * as api from '../lib/api'

const fresh = () => Array(TARGET_COUNT).fill(false)

export default function CalibrationPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const fromSettings = params.get('from') === 'settings'
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const showToast = useUiStore((s) => s.showToast)

  const [done, setDone] = useState(fresh)
  const [taps, setTaps] = useState([])
  const [misses, setMisses] = useState(0)
  const [result, setResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const last = useRef(performance.now())

  const count = done.filter(Boolean).length

  useEffect(() => {
    if (taps.length === TARGET_COUNT) setResult(scoreCalibration({ taps, misses }))
  }, [taps, misses])

  function hit(i, e) {
    if (done[i] || result) return
    const now = performance.now()
    let offset = 0
    if (e?.currentTarget) {
      const r = e.currentTarget.getBoundingClientRect()
      offset = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
    }
    setTaps((list) => [...list, { offset, ms: now - last.current }])
    last.current = now
    setDone((d) => d.map((v, j) => (j === i ? true : v)))
  }

  function missTap() {
    if (!result) setMisses((m) => m + 1)
  }

  function repeat() {
    setDone(fresh())
    setTaps([])
    setMisses(0)
    setResult(null)
    last.current = performance.now()
  }

  async function accept() {
    setSaving(true)
    const res = await updateProfile({ buttonScale: result.scale, setupComplete: true })
    api.saveCalibration(result).catch(() => {})
    setSaving(false)
    if (!res.synced) showToast(t('states.savedLocal'), { kind: 'info' })
    navigate(fromSettings ? '/caregiver/settings' : '/board', { replace: true })
  }

  return (
    <Screen title={t('calibration.title')} role={fromSettings ? undefined : t('setup.step', { n: 3 })}
      onBack={() => navigate(fromSettings ? '/caregiver/settings' : '/setup/profile')}
      footer={
        <div className="footer-actions">
          <Button variant="secondary" onClick={repeat}>{t('calibration.repeat')}</Button>
          <Button disabled={!result} loading={saving} onClick={accept}>{t('calibration.accept')}</Button>
        </div>
      }>
      <p className="cal-instruction">{t('calibration.instruction')}</p>
      <p className="cal-progress" aria-live="polite">{t('calibration.progress', { done: count, total: TARGET_COUNT })}</p>
      <div className="cal-area" onPointerDown={missTap}>
        {done.map((isDone, i) => (
          <button key={i} type="button" className={`cal-target${isDone ? ' cal-target--done' : ''}`}
            aria-label={t('calibration.target', { n: i + 1 })}
            onPointerDown={(e) => { e.stopPropagation(); hit(i, e) }}
            onClick={(e) => { if (e.detail === 0) hit(i, null) }}>
            {isDone && <IconCheck size={28} />}
          </button>
        ))}
      </div>
      {result && (
        <Notice kind="success" title={t('calibration.accuracy', { value: result.accuracy })}>
          {t('calibration.size', { level: t(`calibration.levels.${result.level}`) })}
        </Notice>
      )}
    </Screen>
  )
}
