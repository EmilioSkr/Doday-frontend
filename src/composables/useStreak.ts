import { ref } from 'vue'
import type { Streak } from '@/types/streak'
import { apiErrorMessage, getJson } from '@/utils/api'

const streak = ref<Streak | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

async function loadStreak(silent = false) {
  if (!silent) loading.value = true
  error.value = null
  try {
    streak.value = await getJson<Streak>('/api/streak')
  } catch (cause) {
    error.value = apiErrorMessage(cause)
  } finally {
    loading.value = false
  }
}

export function useStreak() {
  return { streak, loading, error, loadStreak }
}
