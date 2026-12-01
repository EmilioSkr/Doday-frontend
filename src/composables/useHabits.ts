import { computed, ref } from 'vue'
import type { Habit } from '@/types/habit'
import { apiErrorMessage, deleteResource, getJson, sendJson } from '@/utils/api'
import { useStreak } from './useStreak'
import { useToast } from './useToast'

const habits = ref<Habit[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const toast = useToast()

// Serie, längste Serie und die sieben Tage kommen vom Backend (GET /api/streak).
const { streak: streakData, error: streakError, loadStreak } = useStreak()

// silent: im Hintergrund neu laden, ohne den Ladehinweis zu zeigen
async function loadHabits(silent = false) {
  if (!silent) loading.value = true
  error.value = null
  try {
    habits.value = await getJson<Habit[]>('/api/habits')
  } catch (cause) {
    error.value = apiErrorMessage(cause)
  } finally {
    loading.value = false
  }
  // Nach den Gewohnheiten laden: Das Backend führt beim Abruf den Tageswechsel aus.
  await loadStreak(true)
}

const total = computed(() => habits.value.length)
const doneCount = computed(() => habits.value.filter((h) => h.done).length)
const remaining = computed(() => total.value - doneCount.value)
const allDone = computed(() => total.value > 0 && remaining.value === 0)
const percent = computed(() =>
  total.value === 0 ? 0 : Math.round((doneCount.value / total.value) * 100),
)

// So viele Gewohnheiten müssen heute erledigt sein, damit die Flamme zählt (Einstellung).
const requiredCount = computed(() =>
  total.value === 0
    ? 0
    : Math.max(1, Math.min(streakData.value?.requiredHabits ?? total.value, total.value)),
)
const flameToday = computed(() => total.value > 0 && doneCount.value >= requiredCount.value)
const streak = computed(() => streakData.value?.currentStreak ?? 0)
const longestStreak = computed(() => streakData.value?.longestStreak ?? 0)
const week = computed(() => streakData.value?.week ?? [])

const plural = (n: number) => `Gewohnheit${n === 1 ? '' : 'en'}`
const hint = computed(() => {
  if (total.value === 0) return 'Lege eine Gewohnheit an, um deine erste Flamme zu verdienen.'
  if (allDone.value) return 'Heute ist alles erledigt.'
  if (flameToday.value) {
    return `Flamme für heute gesichert. Noch ${remaining.value} ${plural(remaining.value)} offen.`
  }
  const missing = requiredCount.value - doneCount.value
  return `Noch ${missing} ${plural(missing)} bis zur nächsten Flamme.`
})

/** Gibt eine Fehlermeldung zurück, oder null bei Erfolg. Das Formular zeigt sie selbst an. */
async function addHabit(name: string, done = false): Promise<string | null> {
  try {
    const created = await sendJson<Habit>('/api/habits', 'POST', { name: name.trim(), done })
    habits.value.push(created)
  } catch (cause) {
    return apiErrorMessage(cause)
  }
  await loadStreak(true)
  return null
}

/** Benennt eine Gewohnheit um. Gibt eine Fehlermeldung zurück, oder null bei Erfolg. */
async function renameHabit(id: number, name: string): Promise<string | null> {
  const habit = habits.value.find((h) => h.id === id)
  if (!habit) return 'Die Gewohnheit existiert nicht mehr.'
  try {
    const updated = await sendJson<Habit>(`/api/habits/${id}`, 'PUT', {
      name: name.trim(),
      done: habit.done,
    })
    const index = habits.value.findIndex((item) => item.id === id)
    if (index !== -1) habits.value[index] = updated
    return null
  } catch (cause) {
    return apiErrorMessage(cause)
  }
}

// Optimistisch: das Häkchen wechselt sofort, bei einem Fehler geht es zurück und eine Meldung erscheint.
// Das Backend bekommt den neuen Wert fest vorgegeben (PATCH), kein Umschalten.
async function toggleHabit(id: number): Promise<boolean> {
  const habit = habits.value.find((h) => h.id === id)
  if (!habit) return false

  const previous = habit.done
  habit.done = !previous
  try {
    const updated = await sendJson<Habit>(`/api/habits/${id}/done`, 'PATCH', { done: !previous })
    const index = habits.value.findIndex((item) => item.id === id)
    if (index !== -1) habits.value[index] = updated
  } catch (cause) {
    const current = habits.value.find((h) => h.id === id)
    if (current) current.done = previous
    toast.error(`„${habit.name}“ konnte nicht gespeichert werden: ${apiErrorMessage(cause)}`)
    return false
  }
  await loadStreak(true)
  return true
}

// Löscht sofort aus der Liste und bietet "Rückgängig" an. Rückgängig legt die Gewohnheit neu an.
async function removeHabit(id: number): Promise<boolean> {
  const index = habits.value.findIndex((h) => h.id === id)
  const habit = habits.value[index]
  if (!habit) return false

  habits.value = habits.value.filter((h) => h.id !== id)
  try {
    await deleteResource(`/api/habits/${id}`)
  } catch (cause) {
    habits.value.splice(index, 0, habit)
    toast.error(`„${habit.name}“ konnte nicht gelöscht werden: ${apiErrorMessage(cause)}`)
    return false
  }
  await loadStreak(true)

  toast.undoable(`„${habit.name}“ gelöscht.`, () => {
    void addHabit(habit.name, habit.done).then((message) => {
      if (message) toast.error(`Wiederherstellen fehlgeschlagen: ${message}`)
    })
  })
  return true
}

export function useHabits() {
  return {
    habits,
    loading,
    error,
    streakError,
    loadHabits,
    total,
    doneCount,
    allDone,
    percent,
    streak,
    longestStreak,
    flameToday,
    week,
    hint,
    addHabit,
    renameHabit,
    toggleHabit,
    removeHabit,
  }
}
