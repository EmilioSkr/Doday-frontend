<script setup lang="ts">
import { onMounted, ref, useId } from 'vue'
import { useTasks } from '@/composables/useTasks'
import type { Priority, Task } from '@/types/task'

const props = defineProps<{ task: Task }>()
const emit = defineEmits<{ done: [] }>()
const { editTask } = useTasks()

const uid = useId()
const title = ref(props.task.title)
const dueDate = ref(props.task.dueDate)
const priority = ref<Priority>(props.task.priority)
const error = ref<string | null>(null)
const saving = ref(false)
const titleInput = ref<HTMLInputElement | null>(null)

onMounted(() => titleInput.value?.focus())

async function save() {
  if (!title.value.trim()) {
    error.value = 'Der Titel darf nicht leer sein.'
    return
  }
  if (!dueDate.value) {
    error.value = 'Das Fälligkeitsdatum fehlt.'
    return
  }
  saving.value = true
  error.value = await editTask(props.task.id, {
    title: title.value,
    dueDate: dueDate.value,
    priority: priority.value,
  })
  saving.value = false
  if (!error.value) emit('done')
}
</script>

<template>
  <form class="edit" novalidate @submit.prevent="save" @keydown.esc.stop="emit('done')">
    <div class="field">
      <label :for="`${uid}-title`">Titel</label>
      <input
        :id="`${uid}-title`"
        ref="titleInput"
        v-model="title"
        type="text"
        @input="error = null"
      />
    </div>
    <div class="row">
      <div class="field">
        <label :for="`${uid}-due`">Fällig am</label>
        <input :id="`${uid}-due`" v-model="dueDate" type="date" />
      </div>
      <div class="field">
        <label :for="`${uid}-prio`">Priorität</label>
        <select :id="`${uid}-prio`" v-model="priority">
          <option value="MUST_DO">Muss</option>
          <option value="NORMAL">Normal</option>
          <option value="OPTIONAL">Optional</option>
        </select>
      </div>
    </div>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <div class="buttons">
      <button type="submit" class="save" :disabled="saving">Speichern</button>
      <button type="button" class="cancel" @click="emit('done')">Abbrechen</button>
    </div>
  </form>
</template>

<style scoped>
.edit {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 12px 4px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.row .field {
  flex: 1 1 140px;
}

label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-soft);
}

input,
select {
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
