import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import DayIcon from '../components/DayIcon'
import DoodleCard from '../components/DoodleCard'
import RoughCircle from '../components/RoughCircle'
import { useToggleCompletion } from '../hooks/useCompletions'
import { useStats } from '../hooks/useStats'
import { addDays, dateRange, weekdayOf } from '../lib/logic/dates'
import { dayInfo } from '../lib/logic/dayStatus'
import { finishedOn, isCompleted, isDue } from '../lib/logic/due'
import { xpForDay } from '../lib/logic/xp'
import { categoryLabel } from '../lib/types'

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function Stat({ value, label, fill }: { value: number; label: string; fill: string }) {
  return (
    <DoodleCard fill={fill}>
      <div className="!py-0">
        <p className="font-heading text-3xl leading-none">{value}</p>
        <p className="text-xs opacity-70">{label}</p>
      </div>
    </DoodleCard>
  )
}

export default function Calendar() {
  const { tasks, completions, profile, stats, isLoading, error } = useStats()
  const { toggle } = useToggleCompletion()
  const [monthStart, setMonthStart] = useState<string | null>(null) // first day of the shown month
  const [selected, setSelected] = useState<string | null>(null)

  const today = stats?.today
  const month = monthStart ?? (today ? `${today.slice(0, 7)}-01` : null)

  const days = useMemo(() => {
    if (!month || !today || !profile) return null
    const [y, m] = month.split('-').map(Number)
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
    const dates = dateRange(month, `${month.slice(0, 7)}-${String(last).padStart(2, '0')}`)
    return dates.map((d) => ({ date: d, info: dayInfo(d, today, tasks, completions, profile) }))
  }, [month, today, tasks, completions, profile])

  if (isLoading || !stats || !profile || !today || !month || !days) {
    return <p className="p-6 text-center font-heading text-2xl">{error ? "Couldn't load. Try refreshing." : 'Loading...'}</p>
  }

  const shown = selected ?? today
  const lead = (weekdayOf(month) - profile.week_starts_on + 7) % 7
  const headers = Array.from({ length: 7 }, (_, i) => WEEKDAY_NAMES[(profile.week_starts_on + i) % 7])
  const allDoneCount = days.filter((d) => d.info.status === 'all').length

  const shiftMonth = (delta: number) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(Date.UTC(y, m - 1 + delta, 1))
    setMonthStart(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-01`)
  }

  // detail card: tasks due that day, plus anything checked that day (including archived tasks)
  const isFuture = shown > today
  const dayTasks = isFuture ? [] : tasks.filter(
    (t) => isCompleted(t.id, shown, completions) || isDue(t, shown, completions, profile),
  )
  const shownInfo = dayInfo(shown, today, tasks, completions, profile)
  const xp = xpForDay(shown, today, tasks, completions, profile)
  const summary = {
    all: `All done · +${xp} XP`, some: `Some done · +${xp} XP`, none: 'None done',
    empty: 'Nothing due', future: 'Not yet',
  }[shownInfo.status]

  return (
    <main className="space-y-4 p-4">
      <header className="flex items-center justify-between">
        <button onClick={() => shiftMonth(-1)} aria-label="Previous month"
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white text-2xl">‹</button>
        <h1 className="text-4xl">{format(parseISO(month), 'MMMM yyyy')}</h1>
        <button onClick={() => shiftMonth(1)} aria-label="Next month"
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white text-2xl">›</button>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <Stat value={stats.streaks.current} label="current streak" fill="#FFF0E6" />
        <Stat value={stats.streaks.longest} label="longest" fill="#FFFDF8" />
        <Stat value={allDoneCount} label="all-done days" fill="#FBF0D5" />
      </div>

      <DoodleCard>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {headers.map((h) => <span key={h} className="text-sm font-bold opacity-70">{h}</span>)}
          {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
          {days.map(({ date, info }) => {
            const isToday = date === today
            const future = info.status === 'future'
            const isSel = date === shown
            return (
              <button key={date} disabled={future} onClick={() => setSelected(date)}
                aria-label={`${format(parseISO(date), 'MMM d')}, ${info.status}`} aria-pressed={isSel}
                className={`relative mx-auto flex h-14 w-11 flex-col items-center justify-start rounded-lg pt-1 ${isSel ? 'bg-tan/25' : ''}`}>
                {isToday && <RoughCircle size={44} />}
                <span className={`text-sm font-bold ${future ? 'opacity-40' : ''}`}>{Number(date.slice(8))}</span>
                <DayIcon status={info.status} />
              </button>
            )
          })}
        </div>
      </DoodleCard>

      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-bold" aria-label="Legend">
        <li className="flex items-center gap-1"><DayIcon status="all" /> All done</li>
        <li className="flex items-center gap-1"><DayIcon status="some" /> Some</li>
        <li className="flex items-center gap-1"><DayIcon status="none" /> None</li>
      </ul>

      <DoodleCard>
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-3xl">{format(parseISO(shown), 'EEE, MMM d')}</h2>
            <span className={`text-sm font-bold ${shownInfo.status === 'all' ? 'text-[#3F7A3E]' : 'opacity-70'}`}>{summary}</span>
          </div>
          {dayTasks.length === 0 ? (
            <p className="opacity-70">{isFuture ? 'This day has not happened yet.' : 'No tasks on this day.'}</p>
          ) : (
            <ul>
              {dayTasks.map((t) => {
                const done = isCompleted(t.id, shown, completions)
                // a one-time task finished on a later day can't be checked a second time
                const finished = finishedOn(t, completions)
                const doneLater = !done && !!finished
                return (
                  <li key={t.id}>
                    <button onClick={() => toggle(t, shown)} aria-pressed={done} disabled={doneLater}
                      className="flex w-full items-center gap-3 py-2 text-left">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink ${done ? 'bg-done' : 'bg-white'}`}>
                        {done && <span aria-hidden>✓</span>}
                      </span>
                      <span className={`flex-1 ${done ? '' : 'opacity-80'}`}>
                        {t.emoji ? `${t.emoji} ` : ''}{t.title}
                        <span className="block text-xs opacity-60">{categoryLabel(t.category)}{t.archived ? ' · archived' : ''}
                          {doneLater ? ` · done ${format(parseISO(finished!), 'MMM d')}` : ''}</span>
                      </span>
                      <span className="font-heading text-xl text-[#8A6420]">+{t.xp_value}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {!isFuture && dayTasks.length > 0 && (
            <p className="pt-1 text-sm opacity-70">Tap a task to fix a forgotten check-off.</p>
          )}
        </div>
      </DoodleCard>
    </main>
  )
}
