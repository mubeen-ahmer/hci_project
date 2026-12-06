// talkboard/src/lib/usageQueue.js
// Spoken symbols are queued on the device, then sent to Supabase when there is a connection.
import * as api from './api'
import { cache } from './cache'

let flushing = false

export async function flushUsage() {
  if (flushing || (typeof navigator !== 'undefined' && !navigator.onLine)) return
  const queue = cache.get('usageQueue', [])
  if (!queue.length) return
  flushing = true
  try {
    await api.logUsage(queue)
    cache.set('usageQueue', cache.get('usageQueue', []).slice(queue.length))
  } catch {
    /* keep the queue; try again later */
  } finally {
    flushing = false
  }
}

export function queueUsage(events) {
  if (cache.get('guest', false)) return
  const at = new Date().toISOString()
  cache.set('usageQueue', [...cache.get('usageQueue', []), ...events.map((e) => ({ ...e, at }))])
  flushUsage()
}