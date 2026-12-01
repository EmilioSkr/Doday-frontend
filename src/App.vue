<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import ToastHost from '@/components/ToastHost.vue'
</script>

<template>
  <div class="app">
    <nav class="sidebar" aria-label="Hauptnavigation">
      <RouterLink to="/" class="brand">
        <span>Doday</span>
      </RouterLink>
      <div class="nav-links">
        <RouterLink to="/" class="nav-link">Dashboard</RouterLink>
        <RouterLink to="/tasks" class="nav-link">Aufgaben</RouterLink>
        <RouterLink to="/habits" class="nav-link">Gewohnheiten</RouterLink>
        <RouterLink to="/settings" class="nav-link">Einstellungen</RouterLink>
      </div>
    </nav>

    <main class="content">
      <RouterView />
    </main>

    <ToastHost />
  </div>
</template>

<style scoped>
.app {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  flex: 0 0 248px;
  position: sticky;
  top: 0;
  height: 100vh;
  align-self: flex-start;
  padding: 24px 16px;
  background: var(--ink);
  color: #e7edf2;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.content {
  flex: 1 1 auto;
  min-width: 0;
  padding: 28px 24px 40px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px;
  color: #fff;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.01em;
  text-decoration: none;
}

.nav-links {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-link {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 700;
  color: #c9d4dd;
  text-decoration: none;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.08);
}

.nav-link.router-link-exact-active {
  background: var(--bg);
  color: var(--ink);
}

/* Handy: feste Tab-Leiste unten statt hohem Block über dem Inhalt */
@media (max-width: 899px) {
  .app {
    flex-direction: column;
  }

  .sidebar {
    position: fixed;
    top: auto;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 50;
    flex: none;
    height: auto;
    padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
    gap: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
  }

  .brand {
    display: none;
  }

  .nav-links {
    flex-direction: row;
    gap: 2px;
  }

  .nav-link {
    flex: 1 1 0;
    justify-content: center;
    padding: 0 4px;
    font-size: 13px;
    text-align: center;
  }

  .content {
    padding: 20px 16px calc(88px + env(safe-area-inset-bottom));
  }
}
</style>
