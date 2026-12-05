// talkboard/src/store/useBoardStore.js
import { create } from 'zustand'
import * as api from '../lib/api'
import { cache } from '../lib/cache'
import { buildDefaultBoards } from '../lib/defaultBoards'

const cacheKey = (uid) => `boards:${uid}`

export const useBoardStore = create((set, get) => ({
  boards: [],
  status: 'idle', // idle | loading | ready
  dirty: false, // true when local changes have not reached Supabase yet
  userId: null,

  async load(userId) {
    set({ status: 'loading', userId })
    const cached = cache.get(cacheKey(userId))
    // Unsynced offline edits win over the server copy; push them first.
    if (cached?.dirty && cached.boards?.length) {
      set({ boards: cached.boards, dirty: true, status: 'ready' })
      await get().sync()
      return
    }
    let boards
    let dirty = false
    try {
      boards = await api.fetchBoards()
      if (!boards.length) {
        boards = buildDefaultBoards()
        dirty = true
      }
    } catch {
      if (cached?.boards?.length) {
        boards = cached.boards
      } else {
        boards = buildDefaultBoards()
        dirty = true
      }
    }
    set({ boards, dirty, status: 'ready' })
    cache.set(cacheKey(userId), { boards, dirty })
    if (dirty) await get().sync()
  },

  async sync() {
    const { boards, userId } = get()
    if (!userId) return { synced: false }
    try {
      await api.saveBoards(boards)
      set({ dirty: false })
      cache.set(cacheKey(userId), { boards, dirty: false })
      return { synced: true }
    } catch (error) {
      set({ dirty: true })
      cache.set(cacheKey(userId), { boards, dirty: true })
      return { synced: false, error }
    }
  },

  // Saves on this device first, then tries Supabase.
  async saveAll(next) {
    const { userId } = get()
    set({ boards: next, dirty: true })
    cache.set(cacheKey(userId), { boards: next, dirty: true })
    return get().sync()
  },

  reset() {
    set({ boards: [], status: 'idle', dirty: false, userId: null })
  },
}))
