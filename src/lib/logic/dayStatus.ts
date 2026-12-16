import type { Completion, Profile, Task } from '../types'
import { isDue } from './due'

export type DayStatus = 'all' | 'some' | 'none' | 'empty' | 'future'

export type DayInfo = {
  status: DayStatus
  countedTotal: number // daily + days_of_week tasks due that day
  countedDone: number
  completionCount: number
}

/**
 * Status of one day for the calendar.
 * Weekly tasks never count toward "all", but a weekly completion still makes a day "some".
 * An archived task still counts on days it was completed, so history keeps its icons.
 */
export function dayInfo(
  date: string, today: string, tasks: Task[], completions: Completion[], profile: Profile,
): DayInfo {
  if (date > today) return { status: 'future', countedTotal: 0, countedDone: 0, completionCount: 0 }

  const done = completions.filter((c) => c.local_date === date)
  const doneIds = new Set(done.map((c) => c.task_id))

  const counted = tasks.filter(
    (t) => t.frequency !== 'weekly' && (t.archived ? doneIds.has(t.id) : isDue(t, date, completions, profile)),
  )
  const countedDone = counted.filter((t) => doneIds.has(t.id)).length

  let status: DayStatus
  if (counted.length > 0 && countedDone === counted.length) status = 'all'
  else if (done.length > 0) status = 'some'
  else if (counted.length > 0) status = 'none'
  else status = 'empty'

  return { status, countedTotal: counted.length, countedDone, completionCount: done.length }
}

export const dayStatus = (
  date: string, today: string, tasks: Task[], completions: Completion[], profile: Profile,
): DayStatus => dayInfo(date, today, tasks, completions, profile).status
