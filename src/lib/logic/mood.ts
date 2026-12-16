import type { Completion, Profile, Task } from '../types'
import { addDays, localDateIn, localHourIn } from './dates'
import { computeStreaks, dayKind } from './streak'

export const SAD_HOUR = 20 // 8 PM local time

export type Mood = 'happy' | 'sad'
export type PotatoImage = 'happy' | 'sad' | 'flower' | 'christmas'

export type MoodResult = {
  mood: Mood
  image: PotatoImage
  todayCounts: boolean
  yesterdayMissed: boolean
  streak: number
}

export function getMood(args: {
  now: Date; tasks: Task[]; completions: Completion[]; profile: Profile
}): MoodResult {
  const { now, tasks, completions, profile } = args
  const today = localDateIn(profile.timezone, now)
  const hour = localHourIn(profile.timezone, now)
  const yesterday = addDays(today, -1)

  const todayCounts = dayKind(today, today, tasks, completions, profile) === 'counts'
  const yesterdayMissed = dayKind(yesterday, today, tasks, completions, profile) === 'miss'
  const { current } = computeStreaks(tasks, completions, profile, today)

  let mood: Mood = 'happy'
  if (!todayCounts && (yesterdayMissed || hour >= SAD_HOUR)) mood = 'sad'

  let image: PotatoImage = mood
  if (mood === 'happy') {
    const [, m, d] = today.split('-').map(Number)
    if (m === 12 && d >= 20 && d <= 26) image = 'christmas'
    else if (current >= 30) image = 'flower'
  }
  return { mood, image, todayCounts, yesterdayMissed, streak: current }
}
