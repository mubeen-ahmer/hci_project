// talkboard/src/pages/CaregiverDashboardPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Screen from '../components/Screen'
import Button from '../components/Button'
import Dialog from '../components/Dialog'
import { IconChart, IconChevronRight, IconEdit, IconSettings } from '../components/Icons'
import { useAuthStore } from '../store/useAuthStore'
import { useUiStore } from '../store/useUiStore'

export default function CaregiverDashboardPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const signOut = useAuthStore((s) => s.signOut)
  const guest = useAuthStore((s) => s.guest)
  const lockPin = useUiStore((s) => s.lockPin)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const rows = [
    { to: '/caregiver/editor', icon: <IconEdit size={26} />, title: t('dashboard.editBoard'), sub: t('dashboard.editBoardSub') },
    { to: '/caregiver/history', icon: <IconChart size={26} />, title: t('dashboard.history'), sub: t('dashboard.historySub') },
    { to: '/caregiver/settings', icon: <IconSettings size={26} />, title: t('dashboard.settings'), sub: t('dashboard.settingsSub') },
  ]

  function backToBoard() {
    lockPin()
    navigate('/board')
  }
  async function doSignOut() {
    setBusy(true)
    await signOut()
    navigate('/auth', { replace: true })
  }

  return (
    <>
      <Screen title={t('dashboard.title')} role={t('common.caregiver')} onBack={backToBoard}
        footer={
          <div className="footer-actions">
            <Button variant="secondary" onClick={backToBoard}>{t('dashboard.backToBoard')}</Button>
            {guest
              ? <Button onClick={() => navigate('/auth')}>{t('auth.mode')}</Button>
              : <Button variant="danger" onClick={() => setConfirmOpen(true)}>{t('dashboard.signOut')}</Button>}
          </div>
        }>
        {rows.map((r) => (
          <button key={r.to} type="button" className="nav-row" onClick={() => navigate(r.to)}>
            <span className="nav-row__icon">{r.icon}</span>
            <span className="nav-row__text">
              <span className="nav-row__title">{r.title}</span><br />
              <span className="nav-row__sub">{r.sub}</span>
            </span>
            <IconChevronRight className="flip" size={22} />
          </button>
        ))}
      </Screen>
      <Dialog open={confirmOpen} kind="warning" title={t('dashboard.signOutTitle')}
        primary={{ label: t('dashboard.signOut'), variant: 'danger', loading: busy, onClick: doSignOut }}
        secondary={{ label: t('common.cancel'), onClick: () => setConfirmOpen(false) }}>
        {t('dashboard.signOutText')}
      </Dialog>
    </>
  )
}