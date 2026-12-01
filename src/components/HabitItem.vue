<script setup lang="ts">
import { nextTick, ref, useId } from 'vue'
import CheckButton from './CheckButton.vue'
import { useHabits } from '@/composables/useHabits'
import type { Habit } from '@/types/habit'

const props = withDefaults(
  defineProps<{ habit: Habit; editable?: boolean; removable?: boolean }>(),
  { editable: false, removable: false },
)

defineEmits<{ toggle: [id: number]; remove: [id: number] }>()

const { renameHabit } = useHabits()

const uid = useId()
const editing = ref(false)
const name = ref('')
const error = ref<string | null>(null)
const saving = ref(false)
const nameInput = ref<HTMLInputElement | null>(null)
const editButton = ref<HTMLButtonElement | null>(null)

async function startEdit() {
  name.value = props.habit.name
  error.value = null
  editing.value = true
  await nextTick()
  nameInput.value?.focus()
}

async function closeEdit() {
  editing.value = false
  await nextTick()
  editButton.value?.focus()
}

async function save() {
  if (!name.value.trim()) {
    error.value = 'Der Name darf nicht leer sein.'
    return
  }
  saving.value = true
  error.value = await renameHabit(props.habit.id, name.value)
  saving.value = false
  if (!error.value) await closeEdit()
}
</script>

<template>
  <li v-if="editing" class="row editing">
    <form class="edit" novalidate @submit.prevent="save" @keydown.esc.stop="closeEdit">
      <label :for="`${uid}-name`">Name der Gewohnheit</label>
      <input :id="`${uid}-name`" ref="nameInput" v-model="name" type="text" @input="error = null" />
      <p v-if="error" role="alert" class="error">{{ error }}</p>
      <div class="buttons">
        <button type="submit" class="save" :disabled="saving">Speichern</button>
        <button type="button" class="cancel" @click="closeEdit">Abbrechen</button>
      </div>
    </form>
  </li>
  <li v-else class="row">
    <CheckButton
      :checked="habit.done"
      :label="`${habit.name} für heute abhaken`"
      @toggle="$emit('toggle', habit.id)"
    />
    <span class="name">{{ habit.name }}</span>
    <button
      v-if="editable"
      ref="editButton"
      type="button"
      class="icon-button"
      :aria-label="`${habit.name} bearbeiten`"
      @click="startEdit"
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
      :aria-label="`${habit.name} löschen`"
      @click="$emit('remove', habit.id)"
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

.name {
  flex: 1 1 180px;
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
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

.edit {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding: 12px 4px;
}

label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-soft);
}

input {
  height: 44px;
  padding: 0 12px;
  border: 1px solid #9aa9b6;
  border-radius: 10px;
  background: #fff;
  color: var(--ink);
  font: inherit;
  font-size: 15px;
}

.error {
  margin: 0;
  padding: 10px 14px;
  border-radius: 10px;
  background: #fbe3e0;
  color: #8a1c12;
  font-size: 14px;
  font-weight: 600;
}

.buttons {
  display: flex;
  gap: 8px;
}

.save,
.cancel {
  min-height: 44px;
  padding: 0 18px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

.save {
  border: 0;
  background: var(--ink);
  color: #fff;
}

.save:disabled {
  opacity: 0.6;
  cursor: progress;
}

.cancel {
  border: 1px solid var(--line);
  background: #fff;
  color: var(--ink);
}
</style>
