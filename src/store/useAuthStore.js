// talkboard/src/store/useAuthStore.js
import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'
import * as api from '../lib/api'
import { cache } from '../lib/cache'
import { flushUsage } from '../lib/usageQueue'
import { useUiStore } from './useUiStore'
import { useBoardStore } from './useBoardStore'
import { useMessageStore } from './useMessageStore'
import { GUEST_ID } from '../lib/guest'

let listening = false

const guestProfile = () => ({
  id: GUEST_ID, displayName: '', role: 'caregiver', ageGroup: 'child', language: useUiStore.getState().uiLang,
  highContrast: false, buttonScale: 1, hasPin: false, setupComplete: false,
})

// The id that boards, PIN and settings are stored under: the account id, or the guest id.
export const selectUserId = (s) => s.session?.user?.id ?? (s.guest ? GUEST_ID : null)

export const useAuthStore = create((set, get) => ({
  ready: false,
  session: null,
  profile: null,
  signingOut: false,
  guest: cache.get('guest', false),

  async init() {
    if (!listening) {
      listening = true
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
          if (get().session && !get().signingOut) useUiStore.getState().setSessionExpired(true)
          set({ session: null, profile: null })
        } else if (session) {
          set({ session })
        }
      })
    }
    try {
      const { data } = await supabase.auth.getSession()
      if (data?.session) {
        set({ session: data.session })
        await get().loadProfile()
      } else if (get().guest) {
        set({ profile: cache.get(`profile:${GUEST_ID}`) || guestProfile() })
      }
    } catch {
      /* stay signed out */
    }
    set({ ready: true })
  },

  // Use the app without an account: no network, everything stays on this device.
  startGuest() {
    const profile = cache.get(`profile:${GUEST_ID}`) || guestProfile()
    cache.set('guest', true)
    cache.set(`profile:${GUEST_ID}`, profile)
    set({ guest: true, profile })
  },

  async loadProfile() {
    const uid = get().session?.user?.id
    if (!uid) return null
    try {
      let profile = await api.fetchProfile()
      if (!profile) profile = await api.createProfile(uid)
      const pending = cache.get(`profilePatch:${uid}`)
      if (pending) {
        try {
          profile = await api.updateProfile(uid, pending)
          cache.remove(`profilePatch:${uid}`)
        } catch {
          profile = { ...profile, ...pending }
        }
      }
      cache.set(`profile:${uid}`, profile)
      set({ profile })
      return profile
    } catch (error) {
      const cached = cache.get(`profile:${uid}`)
      if (cached) {
        set({ profile: cached })
        return cached
      }
      throw error
    }
  },

  async signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    if (!data.session) return { needsConfirm: true }
    cache.set('guest', false)
    set({ session: data.session, guest: false, profile: null })
    await get().loadProfile()
    return { needsConfirm: false }
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    cache.set('guest', false)
    set({ session: data.session, guest: false, profile: null })
    await get().loadProfile()
  },

  async signOut() {
    set({ signingOut: true })
    await flushUsage()
    useUiStore.getState().setUiLang(get().profile?.language || 'en')
    useUiStore.getState().lockPin()
    try {
      await supabase.auth.signOut()
    } catch {
      try { await supabase.auth.signOut({ scope: 'local' }) } catch { /* ignore */ }
    }
    cache.remove('usageQueue')
    useBoardStore.getState().reset()
    useMessageStore.getState().clear()
    set({ session: null, profile: null, signingOut: false })
  },

  // Updates the screen straight away, then Supabase. If offline, the change is kept and retried later.
  async updateProfile(patch) {
    if (get().guest && !get().session) {
      const next = { ...get().profile, ...patch }
      set({ profile: next })
      cache.set(`profile:${GUEST_ID}`, next)
      return { synced: true }
    }
    const uid = get().session?.user?.id
    const next = { ...get().profile, ...patch }
    set({ profile: next })
    cache.set(`profile:${uid}`, next)
    const pending = { ...(cache.get(`profilePatch:${uid}`) || {}), ...patch }
    try {
      const saved = await api.updateProfile(uid, pending)
      cache.remove(`profilePatch:${uid}`)
      set({ profile: saved })
      cache.set(`profile:${uid}`, saved)
      return { synced: true }
    } catch (error) {
      cache.set(`profilePatch:${uid}`, pending)
      return { synced: false, error }
    }
  },

  async syncPending() {
    const uid = get().session?.user?.id
    if (!uid || !cache.get(`profilePatch:${uid}`)) return
    try {
      await get().loadProfile()
    } catch {
      /* try again next time */
    }
  },

  markHasPin() {
    set((s) => ({ profile: s.profile ? { ...s.profile, hasPin: true } : s.profile }))
    if (get().guest) cache.set(`profile:${GUEST_ID}`, get().profile)
  },
}))

export function getNextRoute() {
  const { session, guest, profile } = useAuthStore.getState()
  if (!session && !guest) return '/auth'
  if (!profile?.setupComplete) return '/setup/role'
  return '/board'
}