<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()

function runAction(id: number, action?: () => void) {
  action?.()
  dismiss(id)
}
</script>

<template>
  <div class="toasts">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="toast"
      :class="toast.kind"
      :role="toast.kind === 'error' ? 'alert' : 'status'"
    >
      <span class="message">{{ toast.message }}</span>
      <button
        v-if="toast.actionLabel"
        type="button"
        class="action"
        @click="runAction(toast.id, toast.onAction)"
      >
        {{ toast.actionLabel }}
      </button>
      <button type="button" class="close" aria-label="Meldung schließen" @click="dismiss(toast.id)">
        <span aria-hidden="true">×</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  left: 50%;
  bottom: 16px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(480px, calc(100vw - 32px));
  transform: translateX(-50%);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 4px 4px 16px;
  border-radius: 12px;
  background: var(--ink);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 12px 32px rgba(20, 33, 43, 0.28);
  pointer-events: auto;
}

.toast.error {
  background: #8a1c12;
}

.message {
  flex: 1;
  padding: 8px 0;
}

.action,
.close {
  min-width: 44px;
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #fff;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
}

.action {
  padding: 0 12px;
  text-decoration: underline;
}

.close {
  font-size: 22px;
  line-height: 1;
}

.action:focus-visible,
.close:focus-visible {
  outline-color: #fff;
}

@media (max-width: 899px) {
  /* über der unteren Navigationsleiste */
  .toasts {
    bottom: 80px;
  }
}
</style>
