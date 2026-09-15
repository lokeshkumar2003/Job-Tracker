const DAY_MS = 86_400_000
const WEEK_MS = 7 * DAY_MS

function startOfWeek(d: Date): Date {
  const day = d.getUTCDay() // 0=Sun
  const diff = (day + 6) % 7 // days since Monday
  const s = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  s.setUTCDate(s.getUTCDate() - diff)
  return s
}

export interface WeekBucket {
  weekStartISO: string
  label: string
  count: number
}

/** Buckets appliedAt dates into the last `weeks` calendar weeks (Mon-start), oldest first. */
export function weeklySeries(dates: Date[], weeks: number, now = new Date()): WeekBucket[] {
  const thisWeekStart = startOfWeek(now)
  const buckets: WeekBucket[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(thisWeekStart.getTime() - i * WEEK_MS)
    buckets.push({
      weekStartISO: start.toISOString().slice(0, 10),
      label: `${start.getUTCMonth() + 1}/${start.getUTCDate()}`,
      count: 0,
    })
  }
  const byWeek = new Map(buckets.map((b) => [b.weekStartISO, b]))
  const earliest = new Date(thisWeekStart.getTime() - (weeks - 1) * WEEK_MS)

  for (const d of dates) {
    if (d < earliest) continue
    const bucket = byWeek.get(startOfWeek(d).toISOString().slice(0, 10))
    if (bucket) bucket.count++
  }
  return buckets
}

export interface StatusSlice {
  status: string
  count: number
  pct: number
}

export function statusBreakdown(statuses: string[]): StatusSlice[] {
  const total = statuses.length
  const counts = new Map<string, number>()
  for (const s of statuses) counts.set(s, (counts.get(s) ?? 0) + 1)
  return [...counts.entries()]
    .map(([status, count]) => ({ status, count, pct: total ? (count / total) * 100 : 0 }))
    .sort((a, b) => b.count - a.count)
}

export interface TrendResult {
  current: number
  previous: number
  /** null when there's no previous-month baseline to compare against. */
  pctChange: number | null
}

/** Compares counts in the current calendar month vs the prior one, in UTC. */
export function monthOverMonthTrend(dates: Date[], now = new Date()): TrendResult {
  const curMonth = now.getUTCMonth()
  const curYear = now.getUTCFullYear()
  const prevMonth = curMonth === 0 ? 11 : curMonth - 1
  const prevYear = curMonth === 0 ? curYear - 1 : curYear

  let current = 0
  let previous = 0
  for (const d of dates) {
    if (d.getUTCFullYear() === curYear && d.getUTCMonth() === curMonth) current++
    else if (d.getUTCFullYear() === prevYear && d.getUTCMonth() === prevMonth) previous++
  }

  const pctChange = previous === 0 ? (current > 0 ? null : 0) : ((current - previous) / previous) * 100
  return { current, previous, pctChange }
}
