// talkboard/src/components/Icons.jsx
const Svg = ({ size = 24, strokeWidth = 2, className, children }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
    {children}
  </svg>
)
export { Svg }
const make = (children) => (props) => <Svg {...props}>{children}</Svg>

export const IconBack = make(<path d="M19 12H5M12 19l-7-7 7-7" />)
export const IconSpeaker = make(<><path d="M11 5L6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" /></>)
export const IconSpeakerOff = make(<><path d="M11 5L6 9H3v6h3l5 4V5z" /><path d="M22 9l-6 6M16 9l6 6" /></>)
export const IconClose = make(<path d="M18 6L6 18M6 6l12 12" />)
export const IconCheck = make(<path d="M20 6L9 17l-5-5" />)
export const IconTrash = make(<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />)
export const IconPlus = make(<path d="M12 5v14M5 12h14" />)
export const IconCamera = make(<><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.5" /></>)
export const IconGallery = make(<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="M21 16l-5-5-8 8" /></>)
export const IconSettings = make(<><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>)
export const IconCalendar = make(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>)
export const IconChevronDown = make(<path d="M6 9l6 6 6-6" />)
export const IconChevronRight = make(<path d="M9 6l6 6-6 6" />)
export const IconRefresh = make(<><path d="M21 12a9 9 0 11-3-6.7L21 8" /><path d="M21 3v5h-5" /></>)
export const IconHelp = make(<><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 114 1.8c-.9.7-1.5 1.2-1.5 2.2M12 17h.01" /></>)
export const IconBackspace = make(<><path d="M21 5H8l-6 7 6 7h13z" /><path d="M17 9l-5 5M12 9l5 5" /></>)
export const IconEye = make(<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>)
export const IconAlert = make(<path d="M12 3l10 18H2L12 3zM12 10v5M12 18h.01" />)
export const IconWifiOff = make(<path d="M2 8.8a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 20h.01M3 3l18 18" />)
export const IconLock = make(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></>)
export const IconInfo = make(<><circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" /></>)
export const IconGrid = make(<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />)
export const IconEdit = make(<><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 9h8M8 13h5" /></>)
export const IconChart = make(<path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />)