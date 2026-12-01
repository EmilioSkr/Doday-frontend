<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import LoadingNotice from '@/components/LoadingNotice.vue'
import { useSettings } from '@/composables/useSettings'

const { settings, loading, error, loadSettings, saveRequiredHabits } = useSettings()

// Wert des Reglers. Wird erst beim Loslassen gespeichert (change-Ereignis).
const value = ref(1)
const saved = ref(false)

onMounted(async () => {
  await loadSettings()
  if (settings.value) value.value = settings.value.requiredHabits
})

const total = computed(() => settings.value?.totalHabits ?? 0)
const isAll = computed(() => total.value > 0 && value.value === total.value)
const valueText = computed(() =>
  isAll.value ? `Alle ${total.value}` : `${value.value} von ${total.value}`,
)

async function commit() {
  saved.value = false
  saved.value = await saveRequiredHabits(value.value)
}
</script>

<template>
  <section class="view">
    <p v-if="error" role="alert" class="api-error">{{ error }}</p>
    <LoadingNotice :loading="loading" text="Einstellungen werden geladen …" />

    <header>
      <p class="eyebrow">Anpassen</p>
      <h1>Einstellungen</h1>
    </header>

    <section class="card setting">
      <h2>Flamme für den Tag</h2>
      <p class="explain">
        Lege fest, wie viele deiner Gewohnheiten an einem Tag erledigt sein müssen, damit der Tag
        für deine Flamme zählt.
      </p>

      <template v-if="total > 0">
        <div class="value-row">
          <label for="required-habits">Benötigte Gewohnheiten pro Tag</label>
          <output for="required-habits" class="value" aria-live="polite">{{ valueText }}</output>
        </div>

        <input
          id="required-habits"
          v-model.number="value"
          class="slider"
          type="range"
          min="1"
          :max="total"
          step="1"
          :aria-valuetext="valueText"
          @input="saved = false"
          @change="commit"
        />

        <div class="scale" aria-hidden="true">
          <span>1</span>
          <span>Alle ({{ total }})</span>
        </div>

        <p class="example">
          <template v-if="isAll">
            Die Flamme zählt, sobald du alle {{ total }} Gewohnheiten erledigt hast.
          </template>
          <template v-else>
            Die Flamme zählt, sobald du {{ value }} von {{ total }} Gewohnheiten erledigt hast.
          </template>
        </p>

        <p class="note">
          Die Einstellung gilt ab heute. Vergangene Tage werden weiter nach dem Wert bewertet, der
          an dem Tag galt, deine Serie bleibt also stabil.
        </p>

        <p v-if="saved" role="status" class="saved">Gespeichert.</p>
      </template>

      <template v-else-if="!loading">
        <p class="note">
          Du hast noch keine Gewohnheiten. Lege zuerst eine an, dann kannst du hier einstellen, wie
          viele für die Flamme reichen.
        </p>
        <RouterLink to="/habits" class="link-button">Zu den Gewohnheiten</RouterLink>
      </template>
    </section>
  </section>
</template>

<style scoped>
.setting {
  gap: 14px;
  max-width: 640px;
}

.setting h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
}

.explain,
.note,
.example {
  margin: 0;
  font-size: 14px;
  color: var(--ink-soft);
}

.example {
  color: var(--ink);
  font-weight: 600;
}

.value-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  justify-content: space-between;
  align-items: baseline;
}

label {
  font-size: 14px;
  font-weight: 700;
}

.value {
  font-size: 28px;
  font-weight: 800;
  line-height: 1.1;
  color: var(--flame);
}

.slider {
  width: 100%;
  height: 44px;
  margin: 0;
  accent-color: var(--flame);
  cursor: pointer;
}

.slider:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}

.scale {
  display: flex;
  justify-content: space-between;
  margin-top: -6px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-soft);
}

.saved {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--teal);
}

.link-button {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  background: var(--ink);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}
</style>
