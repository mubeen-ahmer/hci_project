// talkboard/src/lib/weeks.js
const pad = (n) => String(n).padStart(2, '0')
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// Returns the last `count` Monday-to-Sunday weeks, newest first.
export function getWeeks(count, lang) {
  const locale = lang === 'ur' ? 'ur-PK' : 'en-GB'
  const fmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
  const monday = new Date()
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const out = []
  for (let i = 0; i < count; i += 1) {
    const start = new Date(monday)
    start.setDate(monday.getDate() - 7 * i)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    out.push({ value: toISO(start), label: `${fmt.format(start)} – ${fmt.format(end)} ${end.getFullYear()}` })
  }
  return out
}
