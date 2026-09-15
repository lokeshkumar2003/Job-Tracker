// Run: node src/lib/dashboard-metrics.test.ts
import assert from 'assert'
import { weeklySeries, statusBreakdown, monthOverMonthTrend } from './dashboard-metrics.ts'

// weeklySeries: buckets by Monday-start week, drops anything before the window.
const now = new Date('2026-09-15T12:00:00Z') // a Tuesday
const dates = [
  new Date('2026-09-15T00:00:00Z'), // this week
  new Date('2026-09-14T00:00:00Z'), // this week (Monday)
  new Date('2026-09-08T00:00:00Z'), // last week
  new Date('2025-01-01T00:00:00Z'), // way outside window
]
const weeks = weeklySeries(dates, 3, now)
assert.strictEqual(weeks.length, 3)
assert.strictEqual(weeks[2].count, 2, 'current week should have 2')
assert.strictEqual(weeks[1].count, 1, 'prior week should have 1')
assert.strictEqual(weeks[0].count, 0)
assert.strictEqual(
  weeks.reduce((s, w) => s + w.count, 0),
  3,
  'the far-outside-window date must not be counted anywhere'
)

// statusBreakdown: percentages sum to 100 and sort descending by count.
const slices = statusBreakdown(['applied', 'applied', 'applied', 'interview', 'rejected'])
assert.strictEqual(slices[0].status, 'applied')
assert.strictEqual(slices[0].count, 3)
assert.ok(Math.abs(slices.reduce((s, x) => s + x.pct, 0) - 100) < 1e-9)
assert.deepStrictEqual(statusBreakdown([]), [])

// monthOverMonthTrend: normal case.
const sepAug = [
  new Date('2026-09-01T00:00:00Z'), new Date('2026-09-02T00:00:00Z'), // 2 in Sep (current)
  new Date('2026-08-01T00:00:00Z'), // 1 in Aug (previous)
]
const t1 = monthOverMonthTrend(sepAug, now)
assert.deepStrictEqual(t1, { current: 2, previous: 1, pctChange: 100 })

// No activity at all last month and none this month either -> flat, not null/NaN.
assert.deepStrictEqual(monthOverMonthTrend([], now), { current: 0, previous: 0, pctChange: 0 })

// Activity this month with zero last month is a new trend, not a divide-by-zero.
const onlyThisMonth = [new Date('2026-09-05T00:00:00Z')]
const t2 = monthOverMonthTrend(onlyThisMonth, now)
assert.strictEqual(t2.current, 1)
assert.strictEqual(t2.previous, 0)
assert.strictEqual(t2.pctChange, null)

// Year boundary: "previous month" from January must be December of the prior year.
const jan = new Date('2026-01-15T00:00:00Z')
const t3 = monthOverMonthTrend(
  [new Date('2026-01-10T00:00:00Z'), new Date('2025-12-20T00:00:00Z')],
  jan
)
assert.deepStrictEqual(t3, { current: 1, previous: 1, pctChange: 0 })

console.log('dashboard-metrics: all passed')
