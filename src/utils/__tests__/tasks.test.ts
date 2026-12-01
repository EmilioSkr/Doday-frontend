import { describe, expect, it } from 'vitest'
import type { Task } from '@/types/task'
import { isOverdue, sortTasks } from '../tasks'

const task = (over: Partial<Task>): Task => ({
  id: 1,
  title: 'Test',
  dueDate: '2026-11-28',
  priority: 'NORMAL',
  status: 'open',
  ...over,
})

describe('sortTasks', () => {
  it('sortiert nach Datum, dann nach Priorität (Muss zuerst)', () => {
    const sorted = sortTasks([
      task({ id: 1, dueDate: '2026-11-29', priority: 'MUST_DO' }),
      task({ id: 2, dueDate: '2026-11-28', priority: 'OPTIONAL' }),
      task({ id: 3, dueDate: '2026-11-28', priority: 'MUST_DO' }),
    ])
    expect(sorted.map((t) => t.id)).toEqual([3, 2, 1])
  })

  it('stellt erledigte Aufgaben ans Ende, auch wenn sie früher fällig sind', () => {
    const sorted = sortTasks([
      task({ id: 1, dueDate: '2026-11-20', status: 'done' }),
      task({ id: 2, dueDate: '2026-12-01', status: 'open' }),
    ])
    expect(sorted.map((t) => t.id)).toEqual([2, 1])
  })

  it('verändert die übergebene Liste nicht', () => {
    const input = [task({ id: 1, status: 'done' }), task({ id: 2 })]
    sortTasks(input)
    expect(input.map((t) => t.id)).toEqual([1, 2])
  })
})

describe('isOverdue', () => {
  it('erkennt offene Aufgaben von gestern', () => {
    expect(isOverdue(task({ dueDate: '2026-11-27' }), '2026-11-28')).toBe(true)
    expect(isOverdue(task({ dueDate: '2026-11-27', status: 'inProgress' }), '2026-11-28')).toBe(
      true,
    )
  })

  it('zählt heute, die Zukunft und erledigte Aufgaben nicht als überfällig', () => {
    expect(isOverdue(task({ dueDate: '2026-11-28' }), '2026-11-28')).toBe(false)
    expect(isOverdue(task({ dueDate: '2026-11-29' }), '2026-11-28')).toBe(false)
    expect(isOverdue(task({ dueDate: '2026-11-01', status: 'done' }), '2026-11-28')).toBe(false)
  })
})
