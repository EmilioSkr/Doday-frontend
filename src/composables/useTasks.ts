import { computed, ref } from 'vue'
import type { Priority, Task, TaskStatus } from '@/types/task'
import { apiErrorMessage, deleteResource, getJson, sendJson } from '@/utils/api'
import { isOverdue, sortTasks } from '@/utils/tasks'
import { useToast } from './useToast'
import { useToday } from './useToday'

type BackendStatus = 'OPEN' | 'IN_PROGRESS' | 'DONE'

interface TaskResponse {
  id: number
  title: string
  dueDate: string
  priority: Priority
  status?: BackendStatus
  /** Ältere Backends kennen nur done. */
  done?: boolean
}

export interface TaskEdit {
  title: string
  dueDate: string
  priority: Priority
}

const fromBackend: Record<BackendStatus, TaskStatus> = {
  OPEN: 'open',
  IN_PROGRESS: 'inProgress',
  DONE: 'done',
}

const toBackend: Record<TaskStatus, BackendStatus> = {
  open: 'OPEN',
  inProgress: 'IN_PROGRESS',
  done: 'DONE',
}

const tasks = ref<Task[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const { today } = useToday()
const toast = useToast()

export function fromResponse(task: TaskResponse): Task {
  return {
    id: task.id,
    title: task.title,
    dueDate: task.dueDate,
    priority: task.priority,
    status: task.status ? fromBackend[task.status] : task.done ? 'done' : 'open',
  }
}

function replaceTask(updated: Task) {
  const index = tasks.value.findIndex((task) => task.id === updated.id)
  if (index !== -1) tasks.value[index] = updated
}

// silent: im Hintergrund neu laden, ohne den Ladehinweis zu zeigen
async function loadTasks(silent = false) {
  if (!silent) loading.value = true
  error.value = null
  try {
    const response = await getJson<TaskResponse[]>('/api/tasks')
    tasks.value = response.map(fromResponse)
  } catch (cause) {
    error.value = apiErrorMessage(cause)
  } finally {
    loading.value = false
  }
}

const sortedTasks = computed(() => sortTasks(tasks.value))
// Offene Aufgaben mit einem Datum vor heute. Sie dürfen nie aus dem Dashboard verschwinden.
const overdueTasks = computed(() => sortedTasks.value.filter((t) => isOverdue(t, today.value)))
const todayTasks = computed(() => sortedTasks.value.filter((t) => t.dueDate === today.value))
const upcomingTasks = computed(() =>
  sortedTasks.value.filter((t) => t.dueDate > today.value && t.status !== 'done'),
)

/** Gibt eine Fehlermeldung zurück, oder null bei Erfolg. Das Formular zeigt sie selbst an. */
async function addTask(
  title: string,
  dueDate: string,
  priority: Priority,
  status: TaskStatus = 'open',
): Promise<string | null> {
  try {
    const created = await sendJson<TaskResponse>('/api/tasks', 'POST', {
      title: title.trim(),
      dueDate,
      priority,
      status: toBackend[status],
    })
    tasks.value.push(fromResponse(created))
    return null
  } catch (cause) {
    return apiErrorMessage(cause)
  }
}

/** Ändert Titel, Datum und Priorität. Gibt eine Fehlermeldung zurück, oder null bei Erfolg. */
async function editTask(id: number, edit: TaskEdit): Promise<string | null> {
  const task = tasks.value.find((t) => t.id === id)
  if (!task) return 'Die Aufgabe existiert nicht mehr.'
  try {
    const updated = await sendJson<TaskResponse>(`/api/tasks/${id}`, 'PUT', {
      title: edit.title.trim(),
      dueDate: edit.dueDate,
      priority: edit.priority,
      status: toBackend[task.status],
    })
    replaceTask(fromResponse(updated))
    return null
  } catch (cause) {
    return apiErrorMessage(cause)
  }
}

// Optimistisch: der Status wechselt sofort, bei einem Fehler geht er zurück und eine Meldung erscheint.
async function setStatus(id: number, status: TaskStatus): Promise<boolean> {
  const task = tasks.value.find((t) => t.id === id)
  if (!task) return false

  const previous = task.status
  task.status = status
  try {
    replaceTask(
      fromResponse(
        await sendJson<TaskResponse>(`/api/tasks/${id}/status`, 'PATCH', {
          status: toBackend[status],
        }),
      ),
    )
    return true
  } catch (cause) {
    const current = tasks.value.find((t) => t.id === id)
    if (current) current.status = previous
    toast.error(`„${task.title}“ konnte nicht gespeichert werden: ${apiErrorMessage(cause)}`)
    return false
  }
}

function toggleTask(id: number): Promise<boolean> {
  const task = tasks.value.find((t) => t.id === id)
  if (!task) return Promise.resolve(false)
  return setStatus(id, task.status === 'done' ? 'open' : 'done')
}

function moveTask(id: number, status: TaskStatus): Promise<boolean> {
  return setStatus(id, status)
}

// Löscht sofort aus der Liste und bietet "Rückgängig" an. Rückgängig legt die Aufgabe neu an.
async function removeTask(id: number): Promise<boolean> {
  const index = tasks.value.findIndex((t) => t.id === id)
  const task = tasks.value[index]
  if (!task) return false

  tasks.value = tasks.value.filter((t) => t.id !== id)
  try {
    await deleteResource(`/api/tasks/${id}`)
  } catch (cause) {
    tasks.value.splice(index, 0, task)
    toast.error(`„${task.title}“ konnte nicht gelöscht werden: ${apiErrorMessage(cause)}`)
    return false
  }

  toast.undoable(`„${task.title}“ gelöscht.`, () => {
    void addTask(task.title, task.dueDate, task.priority, task.status).then((message) => {
      if (message) toast.error(`Wiederherstellen fehlgeschlagen: ${message}`)
    })
  })
  return true
}

export function useTasks() {
  return {
    tasks,
    sortedTasks,
    overdueTasks,
    todayTasks,
    upcomingTasks,
    loading,
    error,
    loadTasks,
    addTask,
    editTask,
    toggleTask,
    moveTask,
    removeTask,
  }
}
