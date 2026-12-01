import { onBeforeUnmount, onMounted } from 'vue'
import { useToday } from './useToday'

const MINUTE = 60_000
const MIN_GAP = 2_000

/**
 * Lädt die Daten neu, sobald der Tab wieder sichtbar wird oder den Fokus bekommt, und beim
 * Tageswechsel. Ohne das zeigt ein über Nacht offener Tab noch die Häkchen von gestern, und ein
 * Klick darauf würde den alten Stand ans Backend schicken.
 */
export function useAutoRefresh(reload: () => void | Promise<void>) {
  const { refreshToday } = useToday()
  let lastRun = 0
  let timer: ReturnType<typeof setInterval> | undefined

  function run(force: boolean) {
    const dayChanged = refreshToday()
    const now = Date.now()
    // visibilitychange und focus feuern oft kurz hintereinander, dann nur einmal laden
    if (!force && !dayChanged && now - lastRun < MIN_GAP) return
    lastRun = now
    void reload()
  }

  function onVisibility() {
    if (document.visibilityState === 'visible') run(false)
  }

  function onFocus() {
    run(false)
  }

  onMounted(() => {
    lastRun = Date.now()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onFocus)
    timer = setInterval(() => {
      if (refreshToday()) run(true)
    }, MINUTE)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('focus', onFocus)
    if (timer) clearInterval(timer)
  })
}
