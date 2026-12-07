<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AddHabitForm from '@/components/AddHabitForm.vue'
import AddTaskForm from '@/components/AddTaskForm.vue'
import DropdownButton from '@/components/DropdownButton.vue'
import HabitList from '@/components/HabitList.vue'
import LoadingNotice from '@/components/LoadingNotice.vue'
import TaskList from '@/components/TaskList.vue'
import { useAutoRefresh } from '@/composables/useAutoRefresh'
import { useHabits } from '@/composables/useHabits'
import { useTasks } from '@/composables/useTasks'
import { useToday } from '@/composables/useToday'
import { quotes, type Quote } from '@/data/quotes'
import { apiErrorMessage, getJson } from '@/utils/api'
import { lastSevenDayLabels, todayLong, weekdayShort } from '@/utils/date'
import { pickQuote } from '@/utils/quotes'

const {
  overdueTasks,
  todayTasks,
  upcomingTasks,
  loading: tasksLoading,
  error: tasksError,
  loadTasks,
  toggleTask,
} = useTasks()
const {
  habits,
  total,
  doneCount,
  percent,
  streak,
  longestStreak,
  week,
  hint,
  loading: habitsLoading,
  error: habitsError,
  streakError,
  loadHabits,
  toggleHabit,
} = useHabits()

const { today } = useToday()

onMounted(() => {
  void Promise.all([loadTasks(), loadHabits()])
})

// Neu laden, wenn der Tab wieder sichtbar wird oder der Tag wechselt (ohne Ladehinweis).
useAutoRefresh(async () => {
  await Promise.all([loadTasks(true), loadHabits(true)])
})

// Die sieben Kreise kommen vom Backend. Solange nichts geladen ist, zeigen sie leere Tage.
const fallbackLabels = lastSevenDayLabels()
const days = computed(() =>
  week.value.length === 7
    ? week.value.map((d) => ({ key: d.date, label: weekdayShort(d.date), on: d.flame }))
    : fallbackLabels.map((label, i) => ({ key: String(i), label, on: false })),
)
// Startzitat: lokal nach Tageszahl. "Neues Zitat" holt über das Backend ein Zitat von ZenQuotes.
const quoteOffset = ref(0)
const apiQuote = ref<Quote | null>(null)
const quoteLoading = ref(false)
const quote = computed<Quote>(
  () => apiQuote.value ?? pickQuote(quotes, Math.floor(Date.now() / 86_400_000), quoteOffset.value),
)

async function showNextQuote() {
  if (quoteLoading.value) return
  quoteLoading.value = true
  try {
    apiQuote.value = await getJson<Quote>('/api/quotes/random')
  } catch (error) {
    // Dienst nicht erreichbar: weiter mit den eingebauten Zitaten.
    console.warn(apiErrorMessage(error))
    apiQuote.value = null
    quoteOffset.value += 1
  } finally {
    quoteLoading.value = false
  }
}
</script>

<template>
  <section class="view">
    <p v-if="tasksError" role="alert" class="api-error">Aufgaben: {{ tasksError }}</p>
    <p v-if="habitsError" role="alert" class="api-error">Gewohnheiten: {{ habitsError }}</p>
    <p v-if="streakError" role="alert" class="api-error">Serie: {{ streakError }}</p>
    <LoadingNotice :loading="tasksLoading || habitsLoading" text="Daten werden geladen …" />
    <header>
      <p class="eyebrow">{{ todayLong() }}</p>
      <h1>Dein Tag im Überblick</h1>
    </header>

    <div class="grid small">
      <section class="flame-card">
        <p class="flame-title">Deine Flammen</p>
        <p class="streak">
          <span class="streak-number">{{ streak }}</span>
          {{ streak === 1 ? 'Tag' : 'Tage' }} in Folge
        </p>
        <ul class="days" aria-label="Die letzten sieben Tage">
          <li v-for="day in days" :key="day.key" class="day">
            <span class="circle" :class="{ on: day.on }" aria-hidden="true" />
            <span aria-hidden="true">{{ day.label }}</span>
            <span class="sr-only"
              >{{ day.label }}: {{ day.on ? 'Flamme erreicht' : 'keine Flamme' }}</span
            >
          </li>
        </ul>
        <p class="small-text">
          Längste Serie: {{ longestStreak }} {{ longestStreak === 1 ? 'Tag' : 'Tage' }}
        </p>
        <RouterLink to="/settings" class="flame-link">Flamme anpassen</RouterLink>
      </section>

      <section class="card quote-card" aria-label="Zitat des Tages">
        <blockquote aria-live="polite">
          <p>„{{ quote.text }}“</p>
          <cite v-if="quote.author">— {{ quote.author }}</cite>
        </blockquote>
        <button class="quote-button" type="button" :disabled="quoteLoading" @click="showNextQuote">
          {{ quoteLoading ? 'Lädt …' : 'Neues Zitat' }}
        </button>
        <p class="quote-credit">
          Zitate von
          <a href="https://zenquotes.io/" target="_blank" rel="noopener noreferrer">ZenQuotes</a>
        </p>
      </section>

      <section class="card">
        <p class="card-label">Gewohnheiten heute</p>
        <p class="progress-number">{{ doneCount }} von {{ total }}</p>
        <div class="bar">
          <div class="bar-fill" :style="{ width: percent + '%' }" />
        </div>
        <p class="hint">{{ hint }}</p>
      </section>
    </div>

    <section v-if="overdueTasks.length > 0" class="card overdue" aria-labelledby="overdue-title">
      <div class="card-head">
        <h2 id="overdue-title">
          Überfällig <span class="overdue-count">{{ overdueTasks.length }}</span>
        </h2>
        <p class="overdue-hint">Diese Aufgaben waren schon fällig und sind noch nicht erledigt.</p>
      </div>
      <TaskList :tasks="overdueTasks" show-due @toggle="toggleTask" />
    </section>

    <div class="grid">
      <section class="card">
        <div class="card-head">
          <h2>Aufgaben für heute</h2>
          <DropdownButton label="Aufgabe" v-slot="{ close }">
            <AddTaskForm autofocus :default-date="today" @added="close" />
          </DropdownButton>
        </div>
        <TaskList
          :tasks="todayTasks"
          empty-text="Für heute ist nichts geplant."
          @toggle="toggleTask"
        />
        <RouterLink to="/tasks" class="link">Alle Aufgaben ansehen</RouterLink>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>Gewohnheiten</h2>
          <DropdownButton label="Gewohnheit" v-slot="{ close }">
            <AddHabitForm autofocus @added="close" />
          </DropdownButton>
        </div>
        <HabitList
          :habits="habits"
          empty-text="Noch keine Gewohnheiten angelegt."
          @toggle="toggleHabit"
        />
        <RouterLink to="/habits" class="link">Alle Gewohnheiten ansehen</RouterLink>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>Demnächst</h2>
        </div>
        <TaskList
          :tasks="upcomingTasks"
          show-due
          empty-text="Keine weiteren offenen Aufgaben."
          @toggle="toggleTask"
        />
      </section>
    </div>
  </section>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
  align-items: start;
}

.grid.small {
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  align-items: stretch;
}

.flame-card {
  background: var(--flame);
  color: #fff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.flame-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.streak {
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
}

.streak-number {
  font-size: 52px;
  font-weight: 800;
  line-height: 1;
}

.days {
  display: flex;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
}

.circle {
  width: 30px;
  height: 30px;
  box-sizing: border-box;
  border-radius: 999px;
  border: 2px dashed #fff;
}

.circle.on {
  background: #fff;
  border-style: solid;
}

.small-text {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}

.flame-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  text-decoration: underline;
}

.flame-link:focus-visible {
  outline-color: #fff;
}

.quote-card {
  justify-content: space-between;
}

.quote-card blockquote {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quote-card blockquote p {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.5;
}

.quote-card cite {
  color: var(--ink-soft);
  font-size: 13px;
  font-style: normal;
}

.quote-button {
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  background: var(--ink);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.quote-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.quote-credit {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--ink-soft);
}

.quote-credit a {
  color: inherit;
}

.overdue {
  border: 2px solid #b42318;
  background: #fff6f5;
}

.overdue h2 {
  color: #8a1c12;
}

.overdue-count {
  display: inline-block;
  min-width: 24px;
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #b42318;
  color: #fff;
  font-size: 13px;
  text-align: center;
}

.overdue-hint {
  margin: 0;
  font-size: 14px;
  color: var(--ink-soft);
}

.card-label {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-soft);
}

.progress-number {
  margin: 0;
  font-size: 40px;
  font-weight: 800;
  line-height: 1.1;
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
  font-size: 14px;
  color: var(--ink-soft);
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  align-items: center;
}

.card-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
}
</style>
