export type Frequency = 'daily' | 'weekly' | 'days_of_week' | 'once'

export type Task = {
  id: string
  user_id: string
  title: string
  category: string
  emoji: string | null
  frequency: Frequency
  days_of_week: number[] | null // 0 = Sunday ... 6 = Saturday
  weekly_target: number | null
  xp_value: number
  due_date?: string | null // YYYY-MM-DD, only for 'once' tasks
  archived: boolean
  sort_order: number
  created_at: string
}

export type TaskInput = Pick<
  Task,
  'title' | 'category' | 'emoji' | 'frequency' | 'days_of_week' | 'weekly_target' | 'xp_value' | 'due_date'
>

export const PRESET_CATEGORIES = [
  { key: 'leetcode', label: 'LeetCode' },
  { key: 'study', label: 'Study' },
  { key: 'reading', label: 'Reading' },
  { key: 'other', label: 'Other' },
] as const

export const categoryLabel = (key: string) =>
  PRESET_CATEGORIES.find((c) => c.key === key)?.label ?? key

// Monday-first display order; values match JS getDay() (0 = Sunday)
export const WEEKDAYS = [
  { value: 1, short: 'M', name: 'Mon' },
  { value: 2, short: 'T', name: 'Tue' },
  { value: 3, short: 'W', name: 'Wed' },
  { value: 4, short: 'T', name: 'Thu' },
  { value: 5, short: 'F', name: 'Fri' },
  { value: 6, short: 'S', name: 'Sat' },
  { value: 0, short: 'S', name: 'Sun' },
]

const shortDate = (ds: string) =>
  new Date(`${ds}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export function repeatLabel(t: Pick<Task, 'frequency' | 'days_of_week' | 'weekly_target' | 'due_date'>) {
  if (t.frequency === 'once') return t.due_date ? `due ${shortDate(t.due_date)}` : 'one time'
  if (t.frequency === 'daily') return 'every day'
  if (t.frequency === 'weekly') return `${t.weekly_target ?? 1}× a week`
  return WEEKDAYS.filter((d) => t.days_of_week?.includes(d.value)).map((d) => d.name).join(', ')
}

export type Completion = {
  id?: string
  user_id?: string
  task_id: string
  local_date: string // YYYY-MM-DD in the user's time zone
  xp_earned: number
}

export type StreakRule = 'any' | 'all'

export type Profile = {
  id?: string
  display_name?: string | null
  timezone: string
  week_starts_on: number // 0 = Sunday, 1 = Monday
  streak_rule: StreakRule
}
