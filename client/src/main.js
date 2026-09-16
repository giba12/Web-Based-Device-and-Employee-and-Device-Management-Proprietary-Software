// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import './style.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

// ── Load persisted theme settings ──────────────────────────────────
import { useThemeStore } from './store/ThemeStore'
const theme = useThemeStore()
theme.loadFromStorage()
// ───────────────────────────────────────────────────────────────────

app.use(router)
app.mount('#app')

// Also load auth from storage (to restore token)  
import { useAuthStore } from './store/AuthStore'
const auth = useAuthStore()
auth.loadFromStorage()