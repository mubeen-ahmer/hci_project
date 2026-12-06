// talkboard/src/store/useUiStore.js
import { create } from 'zustand'
import { cache } from '../lib/cache'

let toastTimer = null

export const useUiStore = create((set) => ({
  toast: null,
  online: typeof navigator === 'undefined' ? true : navigator.onLine,
  contextKey: cache.get('context', 'home'),
  uiLang: cache.get('lang', 'en'),
  muted: cache.get('muted', false),
  padSize: cache.get('padSize', 'medium'),
  pinUntil: 0,
  sessionExpired: false,

  showToast: (message, { kind = 'info', actionLabel, onAction, duration } = {}) => {
    clearTimeout(toastTimer)
    set({ toast: { id: Date.now(), message, kind, actionLabel, onAction } })
    toastTimer = setTimeout(() => set({ toast: null }), duration || (actionLabel ? 6000 : 4000))
  },
  hideToast: () => {
    clearTimeout(toastTimer)
    set({ toast: null })
  },
  setOnline: (online) => set({ online }),
  setContext: (contextKey) => {
    cache.set('context', contextKey)
    set({ contextKey })
  },
  setUiLang: (uiLang) => {
    cache.set('lang', uiLang)
    set({ uiLang })
  },
  setPadSize: (padSize) => {
    cache.set('padSize', padSize)
    set({ padSize })
  },
  toggleMuted: () => set((s) => {
    cache.set('muted', !s.muted)
    return { muted: !s.muted }
  }),
  unlockPin: () => set({ pinUntil: Date.now() + 5 * 60 * 1000 }),
  lockPin: () => set({ pinUntil: 0 }),
  setSessionExpired: (sessionExpired) => set({ sessionExpired }),
}))