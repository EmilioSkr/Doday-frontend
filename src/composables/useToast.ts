import { ref } from 'vue'

export interface Toast {
  id: number
  kind: 'info' | 'error'
  message: string
  actionLabel?: string
  onAction?: () => void
}

const toasts = ref<Toast[]>([])
let nextId = 1

function dismiss(id: number) {
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

function push(toast: Omit<Toast, 'id'>, timeoutMs: number) {
  const id = nextId++
  toasts.value = [...toasts.value, { ...toast, id }]
  setTimeout(() => dismiss(id), timeoutMs)
  return id
}

/** Kurze Meldungen am unteren Rand, auch sichtbar, wenn die Seite gescrollt ist. */
export function useToast() {
  return {
    toasts,
    dismiss,
    error: (message: string) => push({ kind: 'error', message }, 8_000),
    info: (message: string) => push({ kind: 'info', message }, 5_000),
    /** Meldung mit Rückgängig-Knopf, z. B. nach dem Löschen. */
    undoable: (message: string, onAction: () => void) =>
      push({ kind: 'info', message, actionLabel: 'Rückgängig', onAction }, 7_000),
  }
}
