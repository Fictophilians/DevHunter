import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Application, Status } from './api'
import { computeDashboardStats } from './analytics.ts'

let seq = 0

function app(status: Status, appliedAt: string): Application {
  seq += 1
  return {
    id: `test-${seq}`,
    company: 'TestCo',
    role: 'Engineer',
    status,
    link: null,
    notes: null,
    appliedAt,
    createdAt: appliedAt,
    updatedAt: appliedAt,
  }
}

/** Local noon on the given day, so timezone offsets cannot shift the week. */
function at(month: number, day: number, year = 2026): string {
  return new Date(year, month, day, 12).toISOString()
}

// Thursday 10 Dec 2026; its Monday week starts 7 Dec, the window opens 19 Oct.
const NOW = new Date(2026, 11, 10, 12)

describe('computeDashboardStats', () => {
  it('counts statuses and derives the response rate from non-applied replies', () => {
    const stats = computeDashboardStats(
      [
        app('APPLIED', at(11, 9)),
        app('INTERVIEW', at(11, 8)),
        app('OFFER', at(11, 7)),
        app('REJECTED', at(11, 6)),
      ],
      NOW,
    )

    assert.equal(stats.total, 4)
    assert.deepEqual(stats.counts, { APPLIED: 1, INTERVIEW: 1, OFFER: 1, REJECTED: 1 })
    // Interview + Offer + Rejected all count as a response: 3 of 4.
    assert.equal(stats.responseRate, 75)
  })

  it('reports a zero rate when nothing has answered yet', () => {
    const stats = computeDashboardStats([app('APPLIED', at(11, 9)), app('APPLIED', at(11, 8))], NOW)
    assert.equal(stats.responseRate, 0)
  })

  it('handles an empty list without dividing by zero', () => {
    const stats = computeDashboardStats([], NOW)
    assert.equal(stats.total, 0)
    assert.equal(stats.responseRate, 0)
    assert.deepEqual(stats.counts, { APPLIED: 0, INTERVIEW: 0, OFFER: 0, REJECTED: 0 })
    assert.equal(stats.weeks.length, 8)
    assert.ok(stats.weeks.every((w) => w.count === 0))
    assert.deepEqual(stats.recent, [])
  })

  it('buckets applications into Monday-start weeks inside the 8-week window', () => {
    const stats = computeDashboardStats(
      [
        app('APPLIED', at(9, 19)), // Mon 19 Oct: first bucket opens
        app('APPLIED', at(9, 25)), // Sun 25 Oct: still the same week
        app('APPLIED', at(9, 26)), // Mon 26 Oct: second bucket
        app('APPLIED', at(11, 7)), // Mon 7 Dec: last bucket opens
        app('APPLIED', at(11, 10)), // Thu 10 Dec: last bucket, "this week"
        app('APPLIED', at(9, 18)), // Sun 18 Oct: before the window, excluded
      ],
      NOW,
    )

    assert.deepEqual(
      stats.weeks.map((w) => w.count),
      [2, 1, 0, 0, 0, 0, 0, 2],
    )
    assert.equal(stats.weeks[0]!.label, '19 Okt')
    assert.equal(stats.weeks[7]!.label, '7 Des')
  })

  it('counts an unparseable date in totals but not in any week bucket', () => {
    const stats = computeDashboardStats([app('INTERVIEW', 'bukan-tanggal')], NOW)
    assert.equal(stats.total, 1)
    assert.equal(stats.responseRate, 100)
    assert.equal(
      stats.weeks.reduce((sum, w) => sum + w.count, 0),
      0,
    )
  })

  it('returns the five newest applications without mutating the input', () => {
    const input = [
      app('APPLIED', at(11, 1)),
      app('APPLIED', at(11, 9)),
      app('APPLIED', at(11, 3)),
      app('APPLIED', at(11, 8)),
      app('APPLIED', at(11, 2)),
      app('APPLIED', at(11, 7)),
      app('APPLIED', at(11, 4)),
    ]
    const orderBefore = input.map((a) => a.id)

    const stats = computeDashboardStats(input, NOW)

    assert.deepEqual(
      stats.recent.map((a) => a.appliedAt),
      [at(11, 9), at(11, 8), at(11, 7), at(11, 4), at(11, 3)],
    )
    assert.deepEqual(
      input.map((a) => a.id),
      orderBefore,
    )
  })
})
