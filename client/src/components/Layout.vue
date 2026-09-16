<template>
  <!-- ─── Root Container: apply dark-mode class when enabled ──────────── -->
  <div :class="[{ 'dark': theme.darkMode }, 'flex h-screen flex-col']">
    <!-- Topbar: background comes from theme.topbarColor -->
    <header class="bg-black text-white px-6 py-4 shadow flex items-center justify-between">
  <div class="flex items-center gap-4">
    <!-- Menu Button -->
    <button
      @click="sidebarOpen = true"
      class="bg-purple-700 text-white px-3 py-2 rounded shadow"
    >
      ☰
    </button>

    <!-- Welcome Text -->
    <h1 class="text-xl font-semibold">
      Welcome, {{ userName }} ({{ userRole }})
    </h1>
  </div>

  <!-- Right-side controls -->
  <div class="flex items-center">
    <button @click="theme.toggleDarkMode()" class="mr-4">
      <span v-if="theme.darkMode">🌙</span>
      <span v-else>☀️</span>
    </button>

    <button
      @click="logout"
      class="bg-white text-purple-700 font-semibold px-4 py-2 rounded hover:bg-purple-100"
    >
      Logout
    </button>
  </div>
</header>


    <!-- Main Content + Sidebar -->
    <div class="flex flex-1 h-full">
      <!-- Sidebar (slide in/out) -->
      <transition name="slide">
        <aside
  v-show="sidebarOpen"
  class="bg-gray-900 text-white w-64 p-6 flex flex-col h-full shadow-lg"
>
  <!-- Sidebar navigation component -->
  <component :is="sidebarComponent" />

  <!-- Settings link -->
  <router-link
    to="/settings"
    class="flex items-center px-4 py-2 mt-6 text-gray-200 hover:bg-gray-700 rounded transition"
  >
    <span class="mr-3">⚙️</span>
    <span>Settings</span>
  </router-link>

  <!-- Hide menu button pinned at the bottom -->
  <div class="mt-auto">
    <button
      @click="sidebarOpen = false"
      class="mt-4 bg-purple-700 hover:bg-purple-800 rounded px-4 py-2 w-full text-white font-semibold"
    >
      ← Hide Menu
    </button>
  </div>
</aside>

      </transition>

      <!-- Main view area -->
      <main
        class="flex-1 p-8 bg-purple-50 dark:bg-gray-800 overflow-y-auto relative"
      >
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/AuthStore'
import { useThemeStore } from '@/store/ThemeStore'

// Import your existing sidebar components
import AdminSidebar from '@/components/sidebar/AdminSidebar.vue'
import ITSidebar from '@/components/sidebar/ITSidebar.vue'
import HRSidebar from '@/components/sidebar/HRSidebar.vue'
import EmployeeSidebar from '@/components/sidebar/EmployeeSidebar.vue'

const router = useRouter()
const auth = useAuthStore()
const theme = useThemeStore()

// Ensure theme settings are loaded (optional if done in main.js)
theme.loadFromStorage()

const sidebarOpen = ref(true)

// Compute user role and name
const userRole = computed(() => auth.user?.role || 'Employee')
const userName = computed(() => auth.user?.name || 'Guest')

// Pick the correct sidebar based on role
const sidebarComponent = computed(() => {
  switch (userRole.value) {
    case 'Admin':
      return AdminSidebar
    case 'IT':
      return ITSidebar
    case 'HR':
      return HRSidebar
    default:
      return EmployeeSidebar
  }
})

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
/* Slide‐in transition for sidebar */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}
</style>
