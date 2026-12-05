// talkboard/src/lib/pin.js
// Used only for the offline fallback: a salted SHA-256 of the PIN kept on this device after a successful online check.
export async function hashPin(userId, pin) {
  if (!globalThis.crypto?.subtle) return null
  const data = new TextEncoder().encode(`${userId}:${pin}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}
