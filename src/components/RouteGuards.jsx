// talkboard/src/components/RouteGuards.jsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'
import { useUiStore } from '../store/useUiStore'
import CaregiverPinPage from '../pages/CaregiverPinPage'

export function RequireAuth() {
  const session = useAuthStore((s) => s.session)
  const guest = useAuthStore((s) => s.guest)
  const profile = useAuthStore((s) => s.profile)
  if (!session && !guest) return <Navigate to="/auth" replace />
  if (!profile) return <Navigate to="/auth" replace />
  return <Outlet />
}

export function RequireSetup() {
  const profile = useAuthStore((s) => s.profile)
  if (!profile?.setupComplete) return <Navigate to="/setup/role" replace />
  return <Outlet />
}

// Shows the PIN screen until the PIN is entered; unlock lasts 5 minutes or until "Back to board".
export function CaregiverGate() {
  const until = useUiStore((s) => s.pinUntil)
  return until > Date.now() ? <Outlet /> : <CaregiverPinPage />
}