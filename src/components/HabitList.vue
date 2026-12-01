<script setup lang="ts">
import type { Habit } from '@/types/habit'
import HabitItem from './HabitItem.vue'

withDefaults(
  defineProps<{
    habits: Habit[]
    editable?: boolean
    removable?: boolean
    emptyText?: string
  }>(),
  {
    editable: false,
    removable: false,
    emptyText: 'Keine Gewohnheiten in dieser Ansicht.',
  },
)

const emit = defineEmits<{ toggle: [id: number]; remove: [id: number] }>()
</script>

<template>
  <ul v-if="habits.length > 0" class="habit-list">
    <HabitItem
      v-for="habit in habits"
      :key="habit.id"
      :habit="habit"
      :editable="editable"
      :removable="removable"
      @toggle="emit('toggle', $event)"
      @remove="emit('remove', $event)"
    />
  </ul>
  <p v-else class="empty">{{ emptyText }}</p>
</template>

<style scoped>
.habit-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.empty {
  margin: 0;
  padding: 24px 0;
  text-align: center;
  color: var(--ink-soft);
  font-size: 15px;
}
</style>
