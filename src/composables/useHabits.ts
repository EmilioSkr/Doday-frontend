import { computed, ref } from 'vue'
import type { Habit } from '@/types/habit'
import { apiErrorMessage, getJson, sendJson } from '@/utils/api'
import { useStreak } from './useStreak'

interface HabitResponse {
  id: number
  name: string
  done: boolean
}

const habits = ref<Habit[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

// Streak, längster Streak und die sieben Tage kommen vom Backend (GET /api/streak).
const { streak: streakData, error: streakError, loadStreak } = useStreak()

async function loadHabits() {
  loading.value = true
  error.value = null
  try {
    habits.value = await getJson<HabitResponse[]>('/api/habits')
  } catch (cause) {
    error.value = apiErrorMessage(cause)
  } finally {
    loading.value = false
  }
  // Nach den Gewohnheiten laden: Das Backend führt beim Abruf den Tageswechsel aus.
  await loadStreak()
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

async function addHabit(name: string): Promise<boolean> {
  error.value = null
  try {
    const created = await sendJson<HabitResponse>('/api/habits', 'POST', {
      name: name.trim(),
      done: false,
    })
    habits.value.push(created)
  } catch (cause) {
    error.value = apiErrorMessage(cause)
    return false
  }
  await loadStreak()
  return true
}

async function toggleHabit(id: number): Promise<boolean> {
  const habit = habits.value.find((h) => h.id === id)
  if (!habit) return false

  error.value = null
  try {
    const updated = await sendJson<HabitResponse>(`/api/habits/${id}`, 'PUT', {
      name: habit.name,
      done: !habit.done,
    })
    const index = habits.value.findIndex((item) => item.id === id)
    if (index !== -1) habits.value[index] = updated
  } catch (cause) {
    error.value = apiErrorMessage(cause)
    return false
  }
  await loadStreak()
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
    toggleHabit,
  }
}
