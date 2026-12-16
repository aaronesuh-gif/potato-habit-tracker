// Plain-date math on "YYYY-MM-DD" strings. Uses UTC internally so daylight
// saving changes can never create a gap or a double day.

const pad = (n: number) => String(n).padStart(2, '0')
const toMs = (ds: string) => {
  const [y, m, d] = ds.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}
const fromMs = (ms: number) => {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

export const addDays = (ds: string, n: number) => fromMs(toMs(ds) + n * 86_400_000)

/** 0 = Sunday ... 6 = Saturday */
export const weekdayOf = (ds: string) => new Date(toMs(ds)).getUTCDay()

export const startOfWeek = (ds: string, weekStartsOn: number) =>
  addDays(ds, -((weekdayOf(ds) - weekStartsOn + 7) % 7))

/** Every date from `from` to `to`, inclusive. */
export function dateRange(from: string, to: string): string[] {
  const out: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}

/** The calendar date it is right now in an IANA time zone. */
export function localDateIn(timeZone: string, now: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)!.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

/** The hour (0-23) it is right now in an IANA time zone. */
export function localHourIn(timeZone: string, now: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hour: 'numeric', hourCycle: 'h23',
  }).formatToParts(now)
  return Number(parts.find((p) => p.type === 'hour')!.value)
}
