import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/utils/api', async () => {
  const actual = await vi.importActual<typeof import('@/utils/api')>('@/utils/api')
  return {
    ...actual,
    getJson: vi.fn<typeof actual.getJson>(),
    sendJson: vi.fn<typeof actual.sendJson>(),
    deleteResource: vi.fn<typeof actual.deleteResource>(),
  }
})

import { getJson, sendJson } from '@/utils/api'
import { useHabits } from '../useHabits'
import { useToast } from '../useToast'

const get = vi.mocked(getJson)
const send = vi.mocked(sendJson)

describe('useHabits', () => {
  const habits = useHabits()
  const toast = useToast()

  beforeEach(() => {
    vi.clearAllMocks()
    habits.habits.value = [
      { id: 1, name: 'Wasser', done: false },
      { id: 2, name: 'Lesen', done: true },
    ]
    toast.toasts.value = []
    get.mockResolvedValue({ requiredHabits: 1, week: [], currentStreak: 0, longestStreak: 0 })
  })

  it('hakt optimistisch ab und sendet den festen Wert per PATCH', async () => {
    send.mockResolvedValue({ id: 1, name: 'Wasser', done: true })
    const pending = habits.toggleHabit(1)
    expect(habits.habits.value[0]?.done).toBe(true)
    expect(habits.doneCount.value).toBe(2)
    await pending
    expect(send).toHaveBeenCalledWith('/api/habits/1/done', 'PATCH', { done: true })
  })

  it('macht bei einem Fehler zurück', async () => {
    send.mockRejectedValue(new Error('Backend nicht erreichbar: x'))
    expect(await habits.toggleHabit(1)).toBe(false)
    expect(habits.habits.value[0]?.done).toBe(false)
    expect(toast.toasts.value[0]?.kind).toBe('error')
  })
})
