import { NavLink } from 'react-router-dom'

const Icon = ({ d }: { d: string }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)

const TABS = [
  { to: '/', label: 'Today', end: true, d: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z' },
  { to: '/calendar', label: 'Calendar', end: false, d: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
  { to: '/me', label: 'Me', end: false, d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6' },
]

export default function NavBar() {
  return (
    <nav aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-[#FFFDF8] pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-[430px] grid-cols-3">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 ${isActive ? 'font-extrabold text-ink' : 'text-ink/60'}`}>
            {({ isActive }) => (
              <>
                <span className={isActive ? 'text-tan' : ''}><Icon d={t.d} /></span>
                <span className="text-sm">{t.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
