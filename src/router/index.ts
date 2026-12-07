import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

const router = createRouter({
  // Hash-Modus (/#/tasks): Der Server bekommt nur "/" zu sehen, daher gibt es beim Neuladen
  // auf der statischen Render-Seite kein "Not Found" mehr.
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      meta: { title: 'Dashboard' },
      component: HomeView,
    },
    {
      path: '/tasks',
      name: 'tasks',
      meta: { title: 'Aufgaben' },
      // route level code-splitting: wird erst beim Aufruf der Route geladen
      component: () => import('../views/TaskView.vue'),
    },
    {
      path: '/habits',
      name: 'habits',
      meta: { title: 'Gewohnheiten' },
      component: () => import('../views/HabitView.vue'),
    },
    {
      path: '/settings',
      name: 'settings',
      meta: { title: 'Einstellungen' },
      component: () => import('../views/SettingsView.vue'),
    },
  ],
})

// Ein Titel pro Route, damit Tabs, Verlauf und Screenreader die Seiten unterscheiden können
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} – Doday` : 'Doday'
})

export default router
