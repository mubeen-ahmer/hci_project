// talkboard/src/lib/calibration.js
export const TARGET_SIZE = 64
export const TARGET_COUNT = 10
const HALF_DIAGONAL = 45 // furthest a tap can land from the centre of a 64 px target

// taps: [{ offset (px from target centre), ms (time since previous tap) }], misses: taps outside any target
export function scoreCalibration({ taps, misses }) {
  const avgOffset = taps.reduce((sum, t) => sum + t.offset, 0) / Math.max(1, taps.length)
  const avgMs = Math.round(taps.reduce((sum, t) => sum + t.ms, 0) / Math.max(1, taps.length))
  const accuracy = Math.max(0, Math.min(100, Math.round(100 * (1 - avgOffset / HALF_DIAGONAL) - misses * 8)))
  let scale = 1
  let level = 'standard'
  if (accuracy < 75) { scale = 1.15; level = 'comfortable' }
  if (accuracy < 55) { scale = 1.3; level = 'large' }
  if (accuracy < 35) { scale = 1.45; level = 'extraLarge' }
  return { accuracy, avgMs, misses, scale, level }
}
