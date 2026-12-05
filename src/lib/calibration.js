// talkboard/src/lib/calibration.js
export const TARGET_COUNT = 10

// Centres of the circles as a percentage of the test area, so every user takes the same test.
export const TARGET_POSITIONS = [
  [50, 50], [18, 18], [82, 82], [82, 18], [18, 82],
  [50, 15], [50, 85], [15, 50], [85, 50], [35, 65],
]

const LEVELS = [
  { min: 90, scale: 1, level: 'standard' },
  { min: 70, scale: 1.15, level: 'comfortable' },
  { min: 50, scale: 1.3, level: 'large' },
  { min: 0, scale: 1.45, level: 'extraLarge' },
]

// taps: one entry per circle that was hit, { ms: time from the circle appearing to the hit }
// misses: taps that landed outside the circle while it was showing
// accuracy = taps on a circle / all taps (0 misses = 100, 1 = 91, 2 = 83, 5 = 67, 10 = 50)
export function scoreCalibration({ taps, misses }) {
  const accuracy = Math.round((100 * taps.length) / (taps.length + misses))
  const avgMs = Math.round(taps.reduce((sum, t) => sum + t.ms, 0) / taps.length)
  const { scale, level } = LEVELS.find((l) => accuracy >= l.min)
  return { accuracy, avgMs, misses, scale, level }
}