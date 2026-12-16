import type { DayStatus } from '../lib/logic/dayStatus'

/** Small hand-drawn-ish icon for a calendar day. Blank for empty and future days. */
export default function DayIcon({ status }: { status: DayStatus }) {
  if (status === 'all') {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
        <path d="M12 2.8l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.7 6.2 20.1l1.5-6.4L2.8 9.4l6.5-.6z"
          fill="#F5B83A" stroke="#2B2118" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    )
  }
  if (status === 'some') {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
        <circle cx="12" cy="12" r="8.5" fill="#FFFDF8" stroke="#2B2118" strokeWidth="1.8" />
        <path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="#7FB77E" stroke="#2B2118" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    )
  }
  if (status === 'none') {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
        <path d="M6 6l12 12M18 6L6 18" stroke="#7A9CC6" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
      </svg>
    )
  }
  return <span className="block h-6 w-6" />
}
