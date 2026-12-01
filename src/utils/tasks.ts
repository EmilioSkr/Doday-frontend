import type { Priority, Task } from '@/types/task'

const priorityRank: Record<Priority, number> = {
  MUST_DO: 0,
  NORMAL: 1,
  OPTIONAL: 2,
}

// Erledigte Aufgaben ans Ende, sonst nach Fälligkeitsdatum, bei gleichem Datum nach Priorität
// (Muss zuerst). Die übergebene Liste wird nicht verändert.
export function sortTasks(tasks: readonly Task[]): Task[] {
  return [...tasks].sort(
    (a, b) =>
      Number(a.status === 'done') - Number(b.status === 'done') ||
      a.dueDate.localeCompare(b.dueDate) ||
      priorityRank[a.priority] - priorityRank[b.priority],
  )
}

// Offen oder in Bearbeitung und vor heute fällig. Datumstexte "YYYY-MM-DD" lassen sich direkt vergleichen.
export function isOverdue(task: Task, today: string): boolean {
  return task.status !== 'done' && task.dueDate < today
}
