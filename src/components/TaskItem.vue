<script setup lang="ts">
import { nextTick, ref } from 'vue'
import CheckButton from './CheckButton.vue'
import TaskEditForm from './TaskEditForm.vue'
import type { Priority, Task, TaskStatus } from '@/types/task'
import { formatDue } from '@/utils/date'

withDefaults(
  defineProps<{
    task: Task
    showDue?: boolean
    removable?: boolean
    editable?: boolean
    showWorkAction?: boolean
  }>(),
  {
    showDue: false,
    removable: false,
    editable: false,
    showWorkAction: false,
  },
)

defineEmits<{
  toggle: [id: number]
  remove: [id: number]
  move: [id: number, status: TaskStatus]
}>()

const prio: Record<Priority, { label: string; cls: string }> = {
  MUST_DO: { label: 'Muss', cls: 'must' },
  NORMAL: { label: 'Normal', cls: 'normal' },
  OPTIONAL: { label: 'Optional', cls: 'optional' },
}

const editing = ref(false)
const editButton = ref<HTMLButtonElement | null>(null)

// Nach dem Schließen den Fokus zurück auf "Bearbeiten" setzen, sonst landet er im Nichts.
async function closeEdit() {
  editing.value = false
  await nextTick()
  editButton.value?.focus()
}
</script>

<template>
  <li v-if="editing" class="row editing">
    <TaskEditForm :task="task" @done="closeEdit" />
  </li>
  <li v-else class="row" :class="{ done: task.status === 'done' }">
    <CheckButton
      :checked="task.status === 'done'"
      :label="`${task.title} erledigt`"
      @toggle="$emit('toggle', task.id)"
    />
    <span class="title">{{ task.title }}</span>
    <span v-if="showDue" class="due">{{ formatDue(task.dueDate) }}</span>
    <span class="chip" :class="prio[task.priority].cls">{{ prio[task.priority].label }}</span>
    <button
      v-if="showWorkAction && task.status !== 'done'"
      type="button"
      class="work-action"
      @click="$emit('move', task.id, task.status === 'inProgress' ? 'open' : 'inProgress')"
    >
      {{ task.status === 'inProgress' ? 'Zurück zu offen' : 'In Bearbeitung' }}
    </button>
    <button
      v-if="editable"
      ref="editButton"
      type="button"
      class="icon-button"
      :aria-label="`${task.title} bearbeiten`"
      @click="editing = true"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M4 20h4L19 9l-4-4L4 16z" />
        <path d="M13.5 6.5l4 4" />
      </svg>
    </button>
    <button
      v-if="removable"
      type="button"
      class="icon-button"
      :aria-label="`${task.title} löschen`"
      @click="$emit('remove', task.id)"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M4 7h16" />
        <path d="M9 7V4h6v3" />
        <path d="M6 7l1 13h10l1-13" />
      </svg>
    </button>
  </li>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  border-top: 1px solid #edf1f4;
  list-style: none;
}

.title {
  flex: 1 1 180px;
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
}

.done .title {
  text-decoration: line-through;
  color: #5b6b78;
}

.due {
  min-width: 64px;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-soft);
}

.chip {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  margin-right: 4px;
}

.chip.must {
  background: #fbd9c9;
  color: #7c2d0a;
}

.chip.normal {
  background: #dde6ee;
  color: #26394a;
}

.chip.optional {
  background: #e6e9ed;
  color: #424f5b;
}

.icon-button {
  width: 44px;
  height: 44px;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #5b6b78;
  cursor: pointer;
}

.work-action {
  min-height: 36px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
  color: var(--ink);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
</style>
