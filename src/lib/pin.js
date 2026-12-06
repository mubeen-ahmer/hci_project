// talkboard/src/lib/pin.js
// A salted SHA-256 of the PIN kept on this device: the offline fallback for accounts, the only check for guests.
export async function hashPin(userId, pin) {
  if (!globalThis.crypto?.subtle) return `plain:${pin}` // plain http has no crypto.subtle
  const data = new TextEncoder().encode(`${userId}:${pin}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}