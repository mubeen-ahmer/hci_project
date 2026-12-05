// talkboard/src/hooks/useOnlineSync.js
// Tracks the connection and pushes waiting changes (boards, profile, spoken-symbol history) when it returns.
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useUiStore } from '../store/useUiStore'
import { useBoardStore } from '../store/useBoardStore'
import { useAuthStore } from '../store/useAuthStore'
import { flushUsage } from '../lib/usageQueue'

export function useOnlineSync() {
  const { t } = useTranslation()
  useEffect(() => {
    const syncAll = () => {
      flushUsage()
      useAuthStore.getState().syncPending()
      if (useBoardStore.getState().dirty) useBoardStore.getState().sync()
    }
    const goOnline = () => {
      useUiStore.getState().setOnline(true)
      useUiStore.getState().showToast(t('states.backOnline'), { kind: 'success' })
      syncAll()
    }
    const goOffline = () => useUiStore.getState().setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    syncAll()
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [t])
}
