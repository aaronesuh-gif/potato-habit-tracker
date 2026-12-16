import type { Completion, Profile, Task } from '../types'
import { dayInfo } from './dayStatus'

export const DAY_BONUS = 20

/** XP needed to go from level n to n+1. */
export const xpToNext = (level: number) => 100 + 50 * (level - 1)

export function levelFromXp(xp: number) {
  let level = 1
  let remaining = Math.max(0, xp)
  while (remaining >= xpToNext(level)) {
    remaining -= xpToNext(level)
    level += 1
  }
  const xpForNext = xpToNext(level)
  return { level, xpIntoLevel: remaining, xpForNext, progress: remaining / xpForNext }
}

/** XP earned on one day: its completions, plus the bonus if every counted task was done. */
export function xpForDay(
  date: string, today: string, tasks: Task[], completions: Completion[], profile: Profile,
): number {
  const base = completions.filter((c) => c.local_date === date).reduce((s, c) => s + c.xp_earned, 0)
  const bonus = dayInfo(date, today, tasks, completions, profile).status === 'all' ? DAY_BONUS : 0
  return base + bonus
}

/** Total XP = every completion's XP + a bonus for each "all done" day. Never stored. */
export function totalXp(
  tasks: Task[], completions: Completion[], profile: Profile, today: string,
): number {
  const base = completions.reduce((s, c) => s + c.xp_earned, 0)
  const days = new Set(completions.map((c) => c.local_date))
  let bonus = 0
  for (const d of days) {
    if (d <= today && dayInfo(d, today, tasks, completions, profile).status === 'all') bonus += DAY_BONUS
  }
  return base + bonus
}
