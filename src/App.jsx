// talkboard/src/App.jsx
import { useEffect } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { selectUserId, useAuthStore } from './store/useAuthStore'
import { useUiStore } from './store/useUiStore'
import { useBoardStore } from './store/useBoardStore'
import { useOnlineSync } from './hooks/useOnlineSync'
import OfflineBanner from './components/OfflineBanner'
import ToastHost from './components/Toast'
import Dialog from './components/Dialog'
import StateBlock from './components/StateBlock'
import { CaregiverGate, RequireAuth, RequireSetup } from './components/RouteGuards'
import SplashPage from './pages/SplashPage'
import AuthPage from './pages/AuthPage'
import RoleLanguagePage from './pages/RoleLanguagePage'
import ProfileSetupPage from './pages/ProfileSetupPage'
import SetupPinPage from './pages/SetupPinPage'
import CalibrationPage from './pages/CalibrationPage'
import HomeBoardPage from './pages/HomeBoardPage'
import CategoryPage from './pages/CategoryPage'
import ContextBoardPage from './pages/ContextBoardPage'
import EmergencyBoardPage from './pages/EmergencyBoardPage'
import CaregiverDashboardPage from './pages/CaregiverDashboardPage'
import BoardEditorPage from './pages/BoardEditorPage'
import AddSymbolPage from './pages/AddSymbolPage'
import UsageHistoryPage from './pages/UsageHistoryPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'

function SessionExpiredDialog() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const open = useUiStore((s) => s.sessionExpired)
  const signInAgain = () => {
    useUiStore.getState().setSessionExpired(false)
    navigate('/auth', { replace: true })
  }
  return (
    <Dialog open={open} kind="warning" title={t('states.sessionTitle')}
      primary={{ label: t('states.sessionButton'), onClick: signInAgain }}>
      {t('states.sessionText')}
    </Dialog>
  )
}

export default function App() {
  const { t, i18n } = useTranslation()
  const ready = useAuthStore((s) => s.ready)
  const uiLang = useUiStore((s) => s.uiLang)
  const padSize = useUiStore((s) => s.padSize)
  const profileLang = useAuthStore((s) => s.profile?.language)
  const contrast = useAuthStore((s) => Boolean(s.profile?.highContrast))
  const scale = useAuthStore((s) => s.profile?.buttonScale || 1)
  const userId = useAuthStore(selectUserId)
  const hasProfile = useAuthStore((s) => Boolean(s.profile))

  useOnlineSync()

  useEffect(() => {
    useAuthStore.getState().init()
  }, [])

  // Load the signed-in user's boards once.
  useEffect(() => {
    if (!userId || !hasProfile) return
    const boards = useBoardStore.getState()
    if (boards.userId !== userId || boards.status === 'idle') boards.load(userId)
  }, [userId, hasProfile])

  // The saved profile language wins once the user is signed in.
  useEffect(() => {
    if (profileLang && profileLang !== useUiStore.getState().uiLang) useUiStore.getState().setUiLang(profileLang)
  }, [profileLang])

  useEffect(() => {
    i18n.changeLanguage(uiLang)
    const root = document.documentElement
    root.lang = uiLang
    root.dir = uiLang === 'ur' ? 'rtl' : 'ltr'
  }, [uiLang, i18n])

  useEffect(() => {
    const root = document.documentElement
    if (contrast) root.setAttribute('data-contrast', 'high')
    else root.removeAttribute('data-contrast')
  }, [contrast])

  useEffect(() => {
    document.documentElement.dataset.pad = padSize
  }, [padSize])

  useEffect(() => {
    document.documentElement.style.setProperty('--scale', String(scale))
  }, [scale])

  if (!ready) {
    return (
      <div className="app">
        <div className="screen"><StateBlock kind="loading" title={t('common.loading')} /></div>
      </div>
    )
  }

  return (
    <div className="app">
      <OfflineBanner />
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route element={<RequireAuth />}>
          <Route path="/setup/role" element={<RoleLanguagePage />} />
          <Route path="/setup/profile" element={<ProfileSetupPage />} />
          <Route path="/setup/pin" element={<SetupPinPage />} />
          <Route path="/setup/calibration" element={<CalibrationPage />} />
          <Route element={<RequireSetup />}>
            <Route path="/board" element={<HomeBoardPage />} />
            <Route path="/board/:boardKey" element={<ContextBoardPage />} />
            <Route path="/categories" element={<CategoryPage />} />
            <Route path="/emergency" element={<EmergencyBoardPage />} />
            <Route element={<CaregiverGate />}>
              <Route path="/caregiver" element={<CaregiverDashboardPage />} />
              <Route path="/caregiver/editor" element={<BoardEditorPage />} />
              <Route path="/caregiver/add-symbol" element={<AddSymbolPage />} />
              <Route path="/caregiver/history" element={<UsageHistoryPage />} />
              <Route path="/caregiver/settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastHost />
      <SessionExpiredDialog />
    </div>
  )
}