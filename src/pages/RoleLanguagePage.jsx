// talkboard/src/pages/RoleLanguagePage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import Button from '../components/Button'
import SegmentedChoice from '../components/SegmentedChoice'
import { useAuthStore } from '../store/useAuthStore'

export default function RoleLanguagePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const profile = useAuthStore((s) => s.profile)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const [role, setRole] = useState(profile?.role || 'caregiver')
  const [lang, setLang] = useState(profile?.language || i18n.language)

  function pickLanguage(value) {
    setLang(value)
    updateProfile({ language: value }) // switches the screen language straight away
  }
  function next() {
    updateProfile({ role, language: lang })
    navigate('/setup/profile')
  }

  return (
    <Screen title={t('setup.roleTitle')} role={t('setup.step', { n: 1 })}
      footer={<Button full onClick={next}>{t('common.next')}</Button>}>
      <p className="page-text">{t('setup.roleHint')}</p>
      <SegmentedChoice label={t('setup.role')} value={role} onChange={setRole}
        options={[{ value: 'caregiver', label: t('setup.roleCaregiver') }, { value: 'user', label: t('setup.roleUser') }]} />
      <SegmentedChoice label={t('setup.language')} value={lang} onChange={pickLanguage}
        options={[{ value: 'ur', label: 'اردو' }, { value: 'en', label: 'English' }]} />
    </Screen>
  )
}
