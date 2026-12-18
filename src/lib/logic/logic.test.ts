import { describe, expect, it } from 'vitest'
import type { Completion, Profile, Task } from '../types'
import { dateRange, localDateIn, startOfWeek } from './dates'
import { isDue } from './due'
import { dayStatus } from './dayStatus'
import { computeStreaks } from './streak'
import { levelFromXp, totalXp } from './xp'
import { getMood } from './mood'

// Dec 14 2026 is a Monday, Dec 15 Tuesday, Dec 16 Wednesday
const MON = '2026-12-14', TUE = '2026-12-15', WED = '2026-12-16'

const profile = (over: Partial<Profile> = {}): Profile => ({
  timezone: 'America/New_York', week_starts_on: 1, streak_rule: 'any', ...over,
})

let n = 0
const task = (over: Partial<Task> = {}): Task => ({
  id: `t${++n}`, user_id: 'u', title: 'task', category: 'other', emoji: null,
  frequency: 'daily', days_of_week: null, weekly_target: 1, xp_value: 10,
  archived: false, sort_order: 0, created_at: '2026-10-01T12:00:00Z', ...over,
})
const done = (t: Task, date: string): Completion => ({ task_id: t.id, local_date: date, xp_earned: t.xp_value })

describe('streak', () => {
  const t = task()
  it('Mon, Tue, Wed done and today is Wed -> 3', () => {
    const c = [MON, TUE, WED].map((d) => done(t, d))
    expect(computeStreaks([t], c, profile(), WED).current).toBe(3)
  })
  it("Mon, Tue done, nothing yet Wed -> 2 (today doesn't break it)", () => {
    const c = [MON, TUE].map((d) => done(t, d))
    expect(computeStreaks([t], c, profile(), WED).current).toBe(2)
  })
  it('Mon done, nothing Tue, Wed done -> 1', () => {
    const c = [MON, WED].map((d) => done(t, d))
    expect(computeStreaks([t], c, profile(), WED).current).toBe(1)
  })
  it('a day with no tasks due between two done days continues the streak', () => {
    const mw = task({ frequency: 'days_of_week', days_of_week: [1, 3] }) // Mon + Wed only
    const c = [MON, WED].map((d) => done(mw, d))
    expect(computeStreaks([mw], c, profile(), WED).current).toBe(2)
  })
  it('with rule "all", 2 of 3 tasks done does not count', () => {
    const ts = [task(), task(), task()]
    const c = [done(ts[0], TUE), done(ts[1], TUE)]
    expect(computeStreaks(ts, c, profile({ streak_rule: 'all' }), WED).current).toBe(0)
    const full = [...c, done(ts[2], TUE)]
    expect(computeStreaks(ts, full, profile({ streak_rule: 'all' }), WED).current).toBe(1)
  })
  it('longest streak stays correct after the current one breaks', () => {
    const c = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', MON, TUE].map((d) => done(t, d))
    expect(computeStreaks([t], c, profile(), TUE)).toEqual({ current: 2, longest: 5 })
  })
})

describe('day status', () => {
  const three = [task(), task(), task()]
  it('3/3 -> all, 1/3 -> some, 0/3 -> none', () => {
    expect(dayStatus(TUE, WED, three, three.map((x) => done(x, TUE)), profile())).toBe('all')
    expect(dayStatus(TUE, WED, three, [done(three[0], TUE)], profile())).toBe('some')
    expect(dayStatus(TUE, WED, three, [], profile())).toBe('none')
  })
  it('only a weekly task done that day -> some', () => {
    const w = task({ frequency: 'weekly', weekly_target: 3 })
    expect(dayStatus(TUE, WED, [w], [done(w, TUE)], profile())).toBe('some')
  })
  it('day before any tasks existed -> empty', () => {
    expect(dayStatus('2026-09-01', WED, three, [], profile())).toBe('empty')
  })
  it("a task created today doesn't affect yesterday", () => {
    const fresh = task({ created_at: '2026-12-16T15:00:00Z' })
    expect(dayStatus(TUE, WED, [fresh], [], profile())).toBe('empty')
  })
  it('future days are future', () => {
    expect(dayStatus('2026-12-20', WED, three, [], profile())).toBe('future')
  })
  it('archived tasks keep their history', () => {
    const a = task({ archived: true })
    expect(dayStatus(TUE, WED, [a], [done(a, TUE)], profile())).toBe('all')
  })
})

describe('xp and levels', () => {
  it('99 -> level 1, 100 -> level 2, 250 -> level 3, 450 -> level 4', () => {
    expect(levelFromXp(99).level).toBe(1)
    expect(levelFromXp(100).level).toBe(2)
    expect(levelFromXp(249).level).toBe(2)
    expect(levelFromXp(250).level).toBe(3)
    expect(levelFromXp(450).level).toBe(4)
  })
  it('unchecking subtracts the task XP and the all-done bonus if lost', () => {
    const ts = [task({ xp_value: 10 }), task({ xp_value: 20 })]
    const all = ts.map((x) => done(x, TUE))
    expect(totalXp(ts, all, profile(), TUE)).toBe(10 + 20 + 20)
    expect(totalXp(ts, all.slice(1), profile(), TUE)).toBe(20)
    expect(totalXp(ts, [], profile(), TUE)).toBe(0)
  })
})

describe('mood', () => {
  const t = task()
  const base = (now: string, c: Completion[], p = profile()) => getMood({ now: new Date(now), tasks: [t], completions: c, profile: p })
  // NY is UTC-5 in December: 00:59Z = 7:59 PM the evening before
  it('7:59 PM nothing done, streak alive -> happy; 8:00 PM -> sad', () => {
    const c = [done(t, MON)]
    expect(base('2026-12-16T00:59:00Z', c).mood).toBe('happy')
    expect(base('2026-12-16T01:00:00Z', c).mood).toBe('sad')
  })
  it('11 PM with one task done -> happy', () => {
    expect(base('2026-12-16T04:00:00Z', [done(t, TUE)]).mood).toBe('happy')
  })
  it('yesterday missed, 9 AM today -> sad', () => {
    expect(base('2026-12-15T14:00:00Z', []).mood).toBe('sad')
  })
  it('30+ day streak uses the flower, Dec 20-26 uses christmas', () => {
    const days = dateRange('2026-11-10', '2026-12-14').map((d) => done(t, d)) // 35 days
    expect(base('2026-12-15T15:00:00Z', days).image).toBe('flower')
    const xmas = dateRange('2026-12-10', '2026-12-20').map((d) => done(t, d))
    expect(base('2026-12-21T15:00:00Z', xmas).image).toBe('christmas')
  })
})

describe('dates and time zones', () => {
  it('11:30 PM New York time is that day, not the next UTC day', () => {
    expect(localDateIn('America/New_York', new Date('2026-12-16T04:30:00Z'))).toBe('2026-12-15')
  })
  it('weekly tasks reset on the chosen week start day', () => {
    const w = task({ frequency: 'weekly', weekly_target: 1 })
    const c = [done(w, MON)] // Mon Dec 14
    const monday = profile({ week_starts_on: 1 })
    const sunday = profile({ week_starts_on: 0 })
    expect(isDue(w, TUE, c, monday)).toBe(false)
    expect(isDue(w, '2026-12-20', c, monday)).toBe(false) // Sunday: still the same Mon-start week
    expect(isDue(w, '2026-12-21', c, monday)).toBe(true) // next Monday
    expect(isDue(w, '2026-12-20', c, sunday)).toBe(true) // Sunday starts a new week
    expect(startOfWeek('2026-12-16', 1)).toBe('2026-12-14')
    expect(startOfWeek('2026-12-16', 0)).toBe('2026-12-13')
  })
  it('weekly tasks stay due until the target is met', () => {
    const w = task({ frequency: 'weekly', weekly_target: 3 })
    expect(isDue(w, WED, [done(w, MON), done(w, TUE)], profile())).toBe(true)
    expect(isDue(w, WED, [done(w, MON), done(w, TUE), done(w, WED)], profile())).toBe(true) // done today: still listed, as checked
    expect(isDue(w, '2026-12-17', [done(w, MON), done(w, TUE), done(w, WED)], profile())).toBe(false)
  })
  it("daylight saving days don't create a gap or double day", () => {
    expect(dateRange('2026-10-31', '2026-11-02')).toEqual(['2026-10-31', '2026-11-01', '2026-11-02']) // fall back
    expect(dateRange('2026-03-07', '2026-03-09')).toEqual(['2026-03-07', '2026-03-08', '2026-03-09']) // spring forward
    const t = task()
    const c = ['2026-10-31', '2026-11-01', '2026-11-02'].map((d) => done(t, d))
    expect(computeStreaks([t], c, profile(), '2026-11-02').current).toBe(3)
  })
})

describe('one-time tasks', () => {
  const t = task({ frequency: 'once', due_date: TUE })

  it('is not due before its due date, and stays due while overdue', () => {
    expect(isDue(t, MON, [], profile())).toBe(false)
    expect(isDue(t, TUE, [], profile())).toBe(true)
    expect(isDue(t, WED, [], profile())).toBe(true)
  })
  it('stops being due after it is done', () => {
    const c = [done(t, TUE)]
    expect(isDue(t, TUE, c, profile())).toBe(true)
    expect(isDue(t, WED, c, profile())).toBe(false)
  })
  it('counts on the day it was done early, and not on the due date', () => {
    const c = [done(t, MON)]
    expect(isDue(t, MON, c, profile())).toBe(true)
    expect(isDue(t, TUE, c, profile())).toBe(false)
  })
  it('finishing late keeps the earlier overdue days', () => {
    expect(dayStatus(TUE, WED, [t], [done(t, WED)], profile())).toBe('none')
  })
})
