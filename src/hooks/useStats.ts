import { useMemo } from 'react'
import { useTasks } from './useTasks'
import { useCompletions } from './useCompletions'
import { useProfile } from './useProfile'
import { useNow } from './useNow'
import { localDateIn } from '../lib/logic/dates'
import { computeStreaks } from '../lib/logic/streak'
import { levelFromXp, totalXp } from '../lib/logic/xp'
import { getMood } from '../lib/logic/mood'

/** Everything the screens need, derived from tasks + completions + profile. */
export function useStats() {
  const tasksQ = useTasks()
  const compQ = useCompletions()
  const profileQ = useProfile()
  const now = useNow()

  const tasks = tasksQ.data
  const completions = compQ.data
  const profile = profileQ.data

  const stats = useMemo(() => {
    if (!tasks || !completions || !profile) return null
    const today = localDateIn(profile.timezone, now)
    const streaks = computeStreaks(tasks, completions, profile, today)
    const xp = totalXp(tasks, completions, profile, today)
    return {
      today, streaks, xp, level: levelFromXp(xp),
      mood: getMood({ now, tasks, completions, profile }),
    }
  }, [tasks, completions, profile, now])

  return {
    tasks: tasks ?? [], completions: completions ?? [], profile, now, stats,
    isLoading: tasksQ.isLoading || compQ.isLoading || profileQ.isLoading,
    error: tasksQ.error || compQ.error || profileQ.error,
  }
}
