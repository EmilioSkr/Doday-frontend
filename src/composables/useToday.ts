import { ref } from 'vue'
import { isoDate } from '@/utils/date'

// Das heutige Datum als gemeinsamer, reaktiver Wert. Bleibt ein Tab über Mitternacht offen,
// wechseln "Heute", "Überfällig" und "Demnächst" nach refreshToday() von selbst.
const today = ref(isoDate(0))

/** Gibt true zurück, wenn sich das Datum seit dem letzten Aufruf geändert hat. */
function refreshToday(): boolean {
  const current = isoDate(0)
  if (current === today.value) return false
  today.value = current
  return true
}

export function useToday() {
  return { today, refreshToday }
}
