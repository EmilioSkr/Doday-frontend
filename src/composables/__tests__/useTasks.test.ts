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

import { deleteResource, getJson, sendJson } from '@/utils/api'
import { useTasks } from '../useTasks'
import { useToast } from '../useToast'
import { useToday } from '../useToday'

const api = {
  getJson: vi.mocked(getJson),
  sendJson: vi.mocked(sendJson),
  del: vi.mocked(deleteResource),
}

const row = (id: number, dueDate: string, status = 'OPEN', title = `Aufgabe ${id}`) => ({
  id,
  title,
  dueDate,
  priority: 'NORMAL',
  status,
})

describe('useTasks', () => {
  const tasks = useTasks()
  const toast = useToast()
  const { today } = useToday()

  beforeEach(() => {
    vi.clearAllMocks()
    today.value = '2026-11-28'
    tasks.tasks.value = []
    toast.toasts.value = []
  })

  it('übersetzt den Backend-Status, auch IN_PROGRESS', async () => {
    api.getJson.mockResolvedValue([
      row(1, '2026-11-28', 'OPEN'),
      row(2, '2026-11-28', 'IN_PROGRESS'),
      row(3, '2026-11-28', 'DONE'),
    ])
    await tasks.loadTasks()
    expect(tasks.tasks.value.map((t) => t.status)).toEqual(['open', 'inProgress', 'done'])
  })

  it('versteht auch ältere Backends, die nur done kennen', async () => {
    api.getJson.mockResolvedValue([
      { id: 1, title: 'a', dueDate: '2026-11-28', priority: 'NORMAL', done: true },
      { id: 2, title: 'b', dueDate: '2026-11-28', priority: 'NORMAL', done: false },
    ])
    await tasks.loadTasks()
    expect(tasks.tasks.value.map((t) => t.status)).toEqual(['done', 'open'])
  })

  it('zeigt offene Aufgaben von gestern als überfällig und nicht erledigte nie unsichtbar', async () => {
    api.getJson.mockResolvedValue([
      row(1, '2026-11-27', 'OPEN'),
      row(2, '2026-11-20', 'IN_PROGRESS'),
      row(3, '2026-11-27', 'DONE'),
      row(4, '2026-11-28'),
      row(5, '2026-11-29'),
    ])
    await tasks.loadTasks()

    expect(tasks.overdueTasks.value.map((t) => t.id)).toEqual([2, 1])
    expect(tasks.todayTasks.value.map((t) => t.id)).toEqual([4])
    expect(tasks.upcomingTasks.value.map((t) => t.id)).toEqual([5])
  })

  it('verschiebt Heute, Überfällig und Demnächst beim Tageswechsel', async () => {
    api.getJson.mockResolvedValue([row(1, '2026-11-28'), row(2, '2026-11-29')])
    await tasks.loadTasks()
    expect(tasks.overdueTasks.value).toHaveLength(0)

    today.value = '2026-11-29'
    expect(tasks.overdueTasks.value.map((t) => t.id)).toEqual([1])
    expect(tasks.todayTasks.value.map((t) => t.id)).toEqual([2])
  })

  it('hakt optimistisch ab und schickt nur den Status per PATCH', async () => {
    api.getJson.mockResolvedValue([row(1, '2026-11-28')])
    await tasks.loadTasks()
    api.sendJson.mockResolvedValue(row(1, '2026-11-28', 'DONE'))

    const pending = tasks.toggleTask(1)
    expect(tasks.tasks.value[0]?.status).toBe('done') // schon vor der Antwort
    await pending

    expect(api.sendJson).toHaveBeenCalledWith('/api/tasks/1/status', 'PATCH', { status: 'DONE' })
  })

  it('macht bei einem Fehler zurück und zeigt eine Meldung', async () => {
    api.getJson.mockResolvedValue([row(1, '2026-11-28')])
    await tasks.loadTasks()
    api.sendJson.mockRejectedValue(new Error('Backend nicht erreichbar: x'))

    const ok = await tasks.toggleTask(1)

    expect(ok).toBe(false)
    expect(tasks.tasks.value[0]?.status).toBe('open')
    expect(toast.toasts.value[0]?.kind).toBe('error')
  })

  it('löscht sofort, bietet Rückgängig an und legt die Aufgabe dabei neu an', async () => {
    api.getJson.mockResolvedValue([row(1, '2026-11-28', 'IN_PROGRESS', 'Wichtig')])
    await tasks.loadTasks()
    api.del.mockResolvedValue(undefined)

    await tasks.removeTask(1)
    expect(tasks.tasks.value).toHaveLength(0)
    const undo = toast.toasts.value[0]
    expect(undo?.actionLabel).toBe('Rückgängig')

    api.sendJson.mockResolvedValue(row(7, '2026-11-28', 'IN_PROGRESS', 'Wichtig'))
    undo?.onAction?.()
    await vi.waitFor(() => expect(tasks.tasks.value).toHaveLength(1))
    expect(api.sendJson).toHaveBeenCalledWith('/api/tasks', 'POST', {
      title: 'Wichtig',
      dueDate: '2026-11-28',
      priority: 'NORMAL',
      status: 'IN_PROGRESS',
    })
  })

  it('bringt die Aufgabe zurück, wenn das Löschen scheitert', async () => {
    api.getJson.mockResolvedValue([row(1, '2026-11-28'), row(2, '2026-11-28')])
    await tasks.loadTasks()
    api.del.mockRejectedValue(new Error('kaputt'))

    await tasks.removeTask(1)

    expect(tasks.tasks.value.map((t) => t.id)).toEqual([1, 2])
    expect(toast.toasts.value[0]?.kind).toBe('error')
  })

  it('addTask gibt die Fehlermeldung zurück statt sie global zu setzen', async () => {
    api.sendJson.mockRejectedValue(new Error('Der Titel darf nicht leer sein.'))
    const message = await tasks.addTask('x', '2026-11-28', 'NORMAL')
    expect(message).toBe('Der Titel darf nicht leer sein.')
    expect(tasks.error.value).toBeNull()
  })
})
