<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

// Ladehinweis. Dauert es länger, schläft vermutlich der kostenlose Render-Server und wacht gerade auf.
const props = defineProps<{ loading: boolean; text: string }>()

const slow = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

watch(
  () => props.loading,
  (isLoading) => {
    slow.value = false
    if (timer) clearTimeout(timer)
    if (isLoading) timer = setTimeout(() => (slow.value = true), 4_000)
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div v-if="loading" class="notice" role="status">
    <span class="spinner" aria-hidden="true" />
    <div>
      <p class="text">{{ text }}</p>
      <p v-if="slow" class="slow">
        Der Server wacht gerade auf. Das kann beim ersten Aufruf bis zu einer Minute dauern.
      </p>
    </div>
  </div>
</template>

<style scoped>
.notice {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 10px;
  background: #e8f1f0;
  color: var(--ink);
}

.text,
.slow {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.slow {
  margin-top: 4px;
  color: var(--ink-soft);
  font-weight: 500;
}

.spinner {
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 1px;
  border: 3px solid var(--line);
  border-top-color: var(--teal);
  border-radius: 999px;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 3s;
  }
}
</style>
