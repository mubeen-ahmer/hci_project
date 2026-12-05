// talkboard/src/components/SymbolIcon.jsx
import { Svg } from './Icons'

const dots = (
  <>
    <circle cx="5" cy="12" r="1.6" fill="currentColor" />
    <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    <circle cx="19" cy="12" r="1.6" fill="currentColor" />
  </>
)

const ICONS = {
  dots,
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z" />,
  food: <><path d="M6 3v6a2 2 0 004 0V3M8 11v10" /><path d="M16 21V3c2.5 1 3.5 3.5 3.5 6.5 0 1.5-1 2.5-3.5 2.5" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 114 1.8c-.9.7-1.5 1.2-1.5 2.2M12 17h.01" /></>,
  mug: <><path d="M5 8h11v7a5 5 0 01-5 5h-1a5 5 0 01-5-5V8z" /><path d="M16 10h2a2 2 0 010 4h-2M8 3v2M12 3v2" /></>,
  juice: <><path d="M7 8h10l-1 12H8L7 8z" /><path d="M12 8l3-5h3" /></>,
  milk: <><path d="M8 3h8v4l2 3v10H6V10l2-3V3z" /><path d="M6 10h12" /></>,
  tea: <><path d="M4 9h12v4a5 5 0 01-5 5H9a5 5 0 01-5-5V9z" /><path d="M16 10h2a2 2 0 010 4h-2M3 21h14" /></>,
  coffee: <><path d="M5 10h11v5a4 4 0 01-4 4H9a4 4 0 01-4-4v-5z" /><path d="M16 12h2a2 2 0 010 4h-2M8 3v3M12 3v3M4 21h13" /></>,
  bowl: <><path d="M3 12h18a9 9 0 01-18 0z" /><path d="M8 8c0-1.5 1.5-1.5 1.5-3M13 8c0-1.5 1.5-1.5 1.5-3" /></>,
  soup: <><path d="M3 12h18a9 9 0 01-18 0z" /><path d="M7 8c0-1.5 1.5-1.5 1.5-3M12 8c0-1.5 1.5-1.5 1.5-3M17 8c0-1.5 1.5-1.5 1.5-3" /></>,
  bread: <><path d="M4 10a4 4 0 014-4h8a4 4 0 014 4v8H4v-8z" /><path d="M9 10l1.5 3M13.5 10L15 13" /></>,
  apple: <><path d="M12 7c-2-1.5-7-1-7 4.5C5 16 8 21 10 21c1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-5 5-9.5C19 6 14 5.5 12 7z" /><path d="M12 7c0-2 1-3.5 3-4" /></>,
  egg: <path d="M12 3c3.5 0 6.5 6 6.5 10a6.5 6.5 0 01-13 0C5.5 9 8.5 3 12 3z" />,
  biscuit: <><circle cx="12" cy="12" r="9" /><path d="M9 9h.01M14 8h.01M15 13h.01M9 14h.01M12 11.5h.01" /></>,
  doctor: <><path d="M6 3v6a4 4 0 008 0V3" /><path d="M10 13v2a5 5 0 0010 0v-1" /><circle cx="20" cy="12" r="2" /></>,
  pill: <><path d="M10.5 20.5a5 5 0 01-7-7l10-10a5 5 0 017 7l-10 10z" /><path d="M8.5 8.5l7 7" /></>,
  bed: <><path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5" /><circle cx="7" cy="10" r="1.5" /></>,
  tired: <><circle cx="12" cy="12" r="9" /><path d="M8 10h2M14 10h2M9 16c1.5-1.5 4.5-1.5 6 0" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" /></>,
  book: <><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z" /><path d="M8 7h7" /></>,
  ball: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  lunch: <><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M8 8V5h8v3M3 13h18" /></>,
  cart: <><path d="M3 4h2l2.5 11h10l2-8H7" /><circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></>,
  bag: <><path d="M5 8h14l1 13H4L5 8z" /><path d="M9 8V6a3 3 0 016 0v2" /></>,
  money: <><circle cx="12" cy="12" r="9" /><path d="M12 7v10M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5" /></>,
  leaf: <><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" /><path d="M5 19l8-8" /></>,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  bell: <><path d="M6 16v-5a6 6 0 0112 0v5l2 2H4l2-2z" /><path d="M10 21a2 2 0 004 0" /></>,
  toilet: <><path d="M6 3h8v6" /><path d="M5 9h12c0 4-2 6-4 7v5H9v-5c-2-1-4-3-4-7z" /></>,
  alert: <path d="M12 3l10 18H2L12 3zM12 10v5M12 18h.01" />,
  sick: <><circle cx="12" cy="12" r="9" /><path d="M9 10h.01M15 10h.01M8.5 16c1-1.5 2-1.5 3.5 0s2.5 1.5 3.5 0" /></>,
  wind: <path d="M3 9h11a3 3 0 10-3-3M3 15h15a3 3 0 11-3 3M3 12h6" />,
  thermo: <><path d="M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0z" /><path d="M12 9v7" /></>,
  snow: <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />,
  rotate: <><path d="M21 12a9 9 0 11-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
  hospital: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M12 8v8M8 12h8" /></>,
  home: <><path d="M3 11l9-8 9 8v10H3V11z" /><path d="M9 21v-6h6v6" /></>,
  school: <><path d="M2 9l10-5 10 5-10 5L2 9z" /><path d="M6 11.5V17c3 2.5 9 2.5 12 0v-5.5" /></>,
}

export default function SymbolIcon({ name, size = 28 }) {
  return <Svg size={size} strokeWidth={1.6}>{ICONS[name] || dots}</Svg>
}
