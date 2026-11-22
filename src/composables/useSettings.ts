import { ref } from 'vue'
import type { Settings } from '@/types/settings'
import { apiErrorMessage, getJson, sendJson } from '@/utils/api'

const settings = ref<Settings | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

async function loadSettings() {
  loading.value = true
  error.value = null
  try {
    settings.value = await getJson<Settings>('/api/settings')
  } catch (cause) {
    error.value = apiErrorMessage(cause)
  } finally {
    loading.value = false
  }
}

async function saveRequiredHabits(requiredHabits: number): Promise<boolean> {
  error.value = null
  try {
    settings.value = await sendJson<Settings>('/api/settings', 'PUT', { requiredHabits })
    return true
  } catch (cause) {
    error.value = apiErrorMessage(cause)
    return false
  }
}

export function useSettings() {
  return { settings, loading, error, loadSettings, saveRequiredHabits }
}
