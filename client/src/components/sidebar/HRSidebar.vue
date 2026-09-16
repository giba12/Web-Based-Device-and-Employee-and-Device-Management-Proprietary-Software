<template>
  <aside class="bg-gray-900 text-white w-64 p-6 h-full shadow-lg flex flex-col justify-between">
    <div>
      <h2 class="text-xl font-bold mb-6">HR Navigation</h2>
      <nav class="space-y-2">
        <button
          v-for="item in navItems"
          :key="item.path"
          @click="goTo(item.path)"
          class="w-full text-left flex items-center gap-2 px-3 py-2 rounded transition"
          :class="{
            'bg-purple-700': isActive(item.path),
            'hover:bg-gray-700': !isActive(item.path)
          }"
        >
          <span>{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </button>
      </nav>
    </div>
  </aside>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const navItems = [
  { label: 'Dashboard', path: '/home', icon: '📊' },
  { label: 'Directory', path: '/directory', icon: '👥' },
  { label: 'New Onboard', path: '/onboarding', icon: '📝' },
  { label: 'Employee Info', path: '/employee-info', icon: '📄' },
  { label: 'Profile', path: '/profile', icon: '🧑' },
  { label: 'Deboard', path: '/deboarding', icon: '📝' },
  { label: 'Learning Center', path: '/learning', icon: '📘' },
]

const goTo = (path) => router.push(path)
const isActive = (path) => route.path === path
</script>
