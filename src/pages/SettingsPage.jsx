// talkboard/src/pages/SettingsPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import Button from '../components/Button'
import Dialog from '../components/Dialog'
import Switch from '../components/Switch'
import SegmentedChoice from '../components/SegmentedChoice'
import { IconChevronRight, IconHelp, IconRefresh } from '../components/Icons'
import { useAuthStore } from '../store/useAuthStore'
import { useUiStore } from '../store/useUiStore'
import { findVoice, loadVoices } from '../lib/speech'

export default function SettingsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const profile = useAuthStore((s) => s.profile)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const showToast = useUiStore((s) => s.showToast)
  const padSize = useUiStore((s) => s.padSize)
  const setPadSize = useUiStore((s) => s.setPadSize)

  const [lang, setLang] = useState(profile?.language || 'en')
  const [contrast, setContrast] = useState(Boolean(profile?.highContrast))
  const [pad, setPad] = useState(padSize)
  const [saving, setSaving] = useState(false)
  const [savedOpen, setSavedOpen] = useState(false)
  const [urduOpen, setUrduOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  async function pickLanguage(value) {
    if (value === 'ur' && !(await findVoice('ur'))) {
      setUrduOpen(true)
      return
    }
    setLang(value)
  }

  async function retryUrdu() {
    await loadVoices(800)
    if (await findVoice('ur')) {
      setLang('ur')
      setUrduOpen(false)
    } else {
      showToast(t('settings.urduStill'), { kind: 'error' })
    }
  }

  async function save() {
    setSaving(true)
    setPadSize(pad)
    const res = await updateProfile({ language: lang, highContrast: contrast })
    setSaving(false)
    setSavedOpen(true)
    if (!res.synced) showToast(t('states.savedLocal'), { kind: 'info' })
  }

  return (
    <>
      <Screen title={t('settings.title')} role={t('settings.role')} onBack={() => navigate('/caregiver')}
        footer={
          <>
            <Button full loading={saving} onClick={save}>{t('settings.save')}</Button>
            <p className="footer-note">{t('settings.footer')}</p>
          </>
        }>
        <h2 className="section-title">{t('settings.heading')}</h2>
        <SegmentedChoice label={t('settings.language')} value={lang} onChange={pickLanguage}
          options={[{ value: 'ur', label: 'اردو' }, { value: 'en', label: 'English' }]} />
        <p className="hint">{t('settings.note')}</p>
        <SegmentedChoice label={t('settings.padSize')} value={pad} onChange={setPad}
          options={[
            { value: 'small', label: t('settings.padSmall') },
            { value: 'medium', label: t('settings.padMedium') },
            { value: 'large', label: t('settings.padLarge') },
          ]} />
        <p className="hint">{t('settings.padNote')}</p>
        <div className="card">
          <div className="row">
            <div className="row__text">
              <p className="row__title">{t('settings.contrast')}</p>
              <p className="row__sub">{t('settings.contrastText')}</p>
            </div>
            <Switch checked={contrast} onChange={setContrast} label={t('settings.contrast')} />
          </div>
        </div>
        <p className="overline">{t('settings.support')}</p>
        <div className="card">
          <button type="button" className="row" style={{ width: '100%' }} onClick={() => navigate('/setup/calibration?from=settings')}>
            <IconRefresh size={24} />
            <span className="row__text"><span className="row__title">{t('settings.recal')}</span><br /><span className="row__sub">{t('settings.recalText')}</span></span>
            <IconChevronRight className="flip" size={20} />
          </button>
          <button type="button" className="row" style={{ width: '100%' }} onClick={() => setHelpOpen(true)}>
            <IconHelp size={24} />
            <span className="row__text"><span className="row__title">{t('settings.help')}</span><br /><span className="row__sub">{t('settings.helpText')}</span></span>
            <IconChevronRight className="flip" size={20} />
          </button>
        </div>
      </Screen>

      <Dialog open={savedOpen} kind="success" title={t('settings.savedTitle')}
        primary={{ label: t('settings.done'), onClick: () => navigate('/caregiver') }}
        secondary={{ label: t('settings.backToSettings'), onClick: () => setSavedOpen(false) }}>
        {contrast ? t('settings.savedOn') : t('settings.savedOff')} {t('settings.savedHint')}
      </Dialog>
      <Dialog open={urduOpen} kind="offline" title={t('settings.urduTitle')}
        primary={{ label: t('common.tryAgain'), onClick: retryUrdu }}
        secondary={{ label: t('settings.keepEnglish'), onClick: () => setUrduOpen(false) }}
        onClose={() => setUrduOpen(false)}>
        {t('settings.urduText')}
      </Dialog>
      <Dialog open={helpOpen} kind="info" title={t('settings.helpTitle')}
        primary={{ label: t('common.close'), onClick: () => setHelpOpen(false) }}>
        <ul>
          <li>{t('settings.help1')}</li>
          <li>{t('settings.help2')}</li>
          <li>{t('settings.help3')}</li>
          <li>{t('settings.help4')}</li>
        </ul>
      </Dialog>
    </>
  )
}