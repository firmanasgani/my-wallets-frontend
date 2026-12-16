import './assets/actions.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { useAuthStore } from './stores/auth'
import { initializePwaInstall } from './composables/usePwaInstall'
import App from './App.vue'
import router from './router'

if (import.meta.env.PROD) initializePwaInstall()

const app = createApp(App)
app.use(createPinia())
const authStore = useAuthStore()

authStore.tryAutoLogin().finally(() => {
  app.use(router)
  app.mount('#app')
})

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
    console.warn('Moneytory Ledger service worker registration failed.', error)
  })
}
