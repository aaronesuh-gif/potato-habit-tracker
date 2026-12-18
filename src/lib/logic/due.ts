import type { Completion, Profile, Task } from '../types'
import { localDateIn, startOfWeek } from './dates'

/** The local day a task was created, in the user's time zone. */
export const createdDate = (task: Pick<Task, 'created_at'>, timeZone: string) =>
  localDateIn(timeZone, new Date(task.created_at))

export const isCompleted = (taskId: string, date: string, completions: Completion[]) =>
  completions.some((c) => c.task_id === taskId && c.local_date === date)

/** The day a one-time task was finished, or undefined while it's still open. */
export function finishedOn(task: Task, completions: Completion[]): string | undefined {
  if (task.frequency !== 'once') return undefined
  let first: string | undefined
  for (const c of completions) {
    if (c.task_id === task.id && (!first || c.local_date < first)) first = c.local_date
  }
  return first
}

/** Is this task due on this date? Archived tasks and tasks created later never are. */
export function isDue(task: Task, date: string, completions: Completion[], profile: Profile): boolean {
  if (task.archived) return false
  if (createdDate(task, profile.timezone) > date) return false

  if (task.frequency === 'daily') return true

  // one-time: counts from its due date until it's done, and on the day it was done (even if early)
  if (task.frequency === 'once') {
    const finished = finishedOn(task, completions)
    if (finished === date) return true
    return date >= (task.due_date ?? date) && (!finished || date < finished)
  }

  if (task.frequency === 'days_of_week') {
    // weekday of a plain date, 0 = Sunday
    const wd = new Date(`${date}T00:00:00Z`).getUTCDay()
    return (task.days_of_week ?? []).includes(wd)
  }

  // weekly: due every day of the week until completed `weekly_target` times
  const mine = completions.filter((c) => c.task_id === task.id)
  if (mine.some((c) => c.local_date === date)) return true // keep showing it as done
  const weekStart = startOfWeek(date, profile.week_starts_on)
  const before = mine.filter((c) => c.local_date >= weekStart && c.local_date < date).length
  return before < (task.weekly_target ?? 1)
}

export const dueTasks = (tasks: Task[], date: string, completions: Completion[], profile: Profile) =>
  tasks.filter((t) => isDue(t, date, completions, profile))

/** How many times a weekly task was done in the week containing `date`. */
export function weeklyProgress(task: Task, date: string, completions: Completion[], profile: Profile) {
  const weekStart = startOfWeek(date, profile.week_starts_on)
  const done = completions.filter(
    (c) => c.task_id === task.id && c.local_date >= weekStart && c.local_date <= date,
  ).length
  return { done, target: task.weekly_target ?? 1 }
}
