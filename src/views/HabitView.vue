<script setup lang="ts">
import { onMounted } from 'vue'
import HabitList from '@/components/HabitList.vue'
import AddHabitForm from '@/components/AddHabitForm.vue'
import DropdownButton from '@/components/DropdownButton.vue'
import LoadingNotice from '@/components/LoadingNotice.vue'
import { useAutoRefresh } from '@/composables/useAutoRefresh'
import { useHabits } from '@/composables/useHabits'

const {
  habits,
  loading,
  error: apiError,
  streakError,
  loadHabits,
  total,
  doneCount,
  percent,
  streak,
  longestStreak,
  hint,
  toggleHabit,
  removeHabit,
} = useHabits()

onMounted(() => {
  void loadHabits()
})

useAutoRefresh(() => loadHabits(true))

const days = (n: number) => (n === 1 ? 'Tag' : 'Tage')
</script>

<template>
  <section class="view">
    <p v-if="apiError" role="alert" class="api-error">{{ apiError }}</p>
    <p v-if="streakError" role="alert" class="api-error">Serie: {{ streakError }}</p>
    <LoadingNotice :loading="loading" text="Gewohnheiten werden geladen …" />
    <header class="page-head">
      <div>
        <p class="eyebrow">Jeden Tag ein Stück</p>
        <h1>Gewohnheiten und Flammen</h1>
      </div>
      <DropdownButton label="Gewohnheit hinzufügen" v-slot="{ close }">
        <AddHabitForm autofocus @added="close" />
      </DropdownButton>
    </header>

    <div class="stats">
      <section class="stat flame">
        <p class="stat-label">Aktuelle Serie</p>
        <p class="stat-value">
          {{ streak }} <span>{{ days(streak) }}</span>
        </p>
      </section>
      <section class="stat">
        <p class="stat-label">Längste Serie</p>
        <p class="stat-value">
          {{ longestStreak }} <span>{{ days(longestStreak) }}</span>
        </p>
      </section>
      <section class="stat">
        <p class="stat-label">Heute erledigt</p>
        <p class="stat-value">
          {{ doneCount }} <span>von {{ total }} ({{ percent }} %)</span>
        </p>
        <div
          class="bar"
          role="progressbar"
          aria-label="Erledigte Gewohnheiten heute"
          :aria-valuenow="percent"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div class="bar-fill" :style="{ width: percent + '%' }" />
        </div>
      </section>
    </div>
    <p class="hint">{{ hint }}</p>

    <section class="card">
      <HabitList
        :habits="habits"
        editable
        removable
        empty-text="Noch keine Gewohnheiten angelegt."
        @toggle="toggleHabit"
        @remove="removeHabit"
      />
    </section>
  </section>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 20px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #fff;
}

.stat.flame {
  border-color: var(--flame);
  background: var(--flame);
  color: #fff;
}

.stat-label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-soft);
}

.stat.flame .stat-label {
  color: #fff;
}

.stat-value {
  margin: 0;
  font-size: 36px;
  font-weight: 800;
  line-height: 1.1;
}

.stat-value span {
  font-size: 15px;
  font-weight: 600;
}

.bar {
  height: 10px;
  border-radius: 999px;
  background: var(--line);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--teal);
}

.hint {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-soft);
}
</style>
