import type { Completion, Profile, Task } from '../types'
import { createdDate } from './due'
import { dateRange } from './dates'
import { dayInfo, type DayInfo } from './dayStatus'

/** counts = adds to the streak, miss = breaks it, skip = neither (empty or still in progress) */
export type DayKind = 'counts' | 'miss' | 'skip'

export function kindOf(info: DayInfo, rule: Profile['streak_rule']): DayKind {
  switch (info.status) {
    case 'future':
    case 'empty':
      return 'skip'
    case 'all':
      return 'counts'
    case 'none':
      return 'miss'
    case 'some':
      if (rule === 'any') return 'counts'
      // rule "all": a partial day misses, unless only weekly tasks were involved
      return info.countedTotal === 0 ? 'counts' : 'miss'
  }
}

export function dayKind(
  date: string, today: string, tasks: Task[], completions: Completion[], profile: Profile,
): DayKind {
  return kindOf(dayInfo(date, today, tasks, completions, profile), profile.streak_rule)
}

export type Streaks = { current: number; longest: number }

/** Current and longest streak, derived from completions every time. */
export function computeStreaks(
  tasks: Task[], completions: Completion[], profile: Profile, today: string,
): Streaks {
  const starts = [
    ...completions.map((c) => c.local_date),
    ...tasks.map((t) => createdDate(t, profile.timezone)),
  ].filter((d) => d <= today)
  if (starts.length === 0) return { current: 0, longest: 0 }

  const first = starts.reduce((a, b) => (a < b ? a : b))
  let run = 0
  let longest = 0
  for (const date of dateRange(first, today)) {
    let kind = dayKind(date, today, tasks, completions, profile)
    // today isn't over yet, so not counting yet never breaks the streak
    if (date === today && kind !== 'counts') kind = 'skip'
    if (kind === 'counts') {
      run += 1
      longest = Math.max(longest, run)
    } else if (kind === 'miss') {
      run = 0
    }
  }
  return { current: run, longest }
}
