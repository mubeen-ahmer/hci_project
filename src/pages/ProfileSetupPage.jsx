// talkboard/src/pages/ProfileSetupPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import Button from '../components/Button'
import Field from '../components/Field'
import SegmentedChoice from '../components/SegmentedChoice'
import { useAuthStore } from '../store/useAuthStore'

export default function ProfileSetupPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const profile = useAuthStore((s) => s.profile)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const [ageGroup, setAgeGroup] = useState(profile?.ageGroup || 'child')
  const [name, setName] = useState(profile?.displayName || '')
  const [error, setError] = useState('')

  function next() {
    const clean = name.trim()
    if (!clean) {
      setError(t('setup.errName'))
      return
    }
    updateProfile({ ageGroup, displayName: clean })
    navigate(profile?.hasPin ? '/setup/calibration' : '/setup/pin')
  }

  return (
    <Screen title={t('setup.profileTitle')} role={t('setup.step', { n: 2 })} onBack={() => navigate('/setup/role')}
      footer={<Button full onClick={next}>{t('common.next')}</Button>}>
      <SegmentedChoice label={t('setup.ageGroup')} value={ageGroup} onChange={setAgeGroup}
        options={[{ value: 'child', label: t('setup.child') }, { value: 'adult', label: t('setup.adult') }]} />
      <Field label={t('setup.name')} value={name} maxLength={30} placeholder={t('setup.namePh')} error={error}
        onChange={(e) => { setName(e.target.value); setError('') }} />
    </Screen>
  )
}