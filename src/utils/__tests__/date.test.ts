import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatDue, isoDate, weekdayShort } from '../date'

describe('date utils', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 28, 12, 0)) // 28.11.2026, lokale Zeit
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('isoDate rechnet ab heute', () => {
    expect(isoDate()).toBe('2026-11-28')
    expect(isoDate(1)).toBe('2026-11-29')
    expect(isoDate(3)).toBe('2026-12-01')
    expect(isoDate(-1)).toBe('2026-11-27')
  })

  it('formatDue nennt Heute und Morgen, sonst TT.MM.', () => {
    expect(formatDue('2026-11-28')).toBe('Heute')
    expect(formatDue('2026-11-29')).toBe('Morgen')
    expect(formatDue('2026-11-20')).toBe('20.11.')
  })

  it('weekdayShort liefert das Kürzel', () => {
    expect(weekdayShort('2026-11-28')).toBe('Sa')
    expect(weekdayShort('kaputt')).toBe('')
  })
})
