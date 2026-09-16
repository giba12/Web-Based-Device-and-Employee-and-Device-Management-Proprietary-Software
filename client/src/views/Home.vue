<template>
  <div class="relative min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 p-8">
    <!-- Total Employees Box -->
    <div
      class="absolute top-6 right-6 bg-black dark:bg-white text-white dark:text-black font-semibold text-sm px-4 py-2 rounded-lg shadow-md"
    >
      Total Employees: {{ totalEmployees }}
    </div>

    <!-- Welcome & Calendar -->
    <div class="flex flex-col lg:flex-row items-start justify-start space-y-4 lg:space-x-8">
      <!-- Welcome Message -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full lg:w-[250px]">
        <div class="text-lg font-bold text-gray-800 dark:text-white mb-2">Welcome back,</div>
        <div class="text-2xl font-semibold text-blue-600 dark:text-blue-400">
          {{ userName }}
        </div>
      </div>

      <!-- Calendar -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full lg:w-[600px]">
        <!-- Month & Year Header -->
        <div class="flex items-center justify-between mb-4">
          <button @click="prevMonth" class="text-gray-600 hover:text-gray-800 dark:text-gray-300">
            <!-- left arrow svg -->
          </button>
          <h2 class="text-2xl font-bold text-gray-800 dark:text-white">
            {{ monthNames[currentMonth] }} {{ currentYear }}
          </h2>
          <button @click="nextMonth" class="text-gray-600 hover:text-gray-800 dark:text-gray-300">
            <!-- right arrow svg -->
          </button>
        </div>
        <!-- Day labels -->
        <div class="grid grid-cols-7 text-center text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
          <div v-for="d in dayNames" :key="d">{{ d }}</div>
        </div>
        <!-- Date cells -->
        <div class="grid grid-cols-7 gap-1">
          <div
            v-for="(cell, idx) in calendarCells"
            :key="idx"
            class="h-20 flex items-start justify-start p-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            :class="{
              'text-gray-400': cell === '',
              'text-gray-800 dark:text-white': cell !== '',
              'bg-blue-500 text-white': isToday(cell)
            }"
          >
            <span class="text-sm font-medium">{{ cell }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Error message -->
    <div v-if="error" class="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-red-600">
      {{ error }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '@/lib/axios.js'
import { useAuthStore } from '../store/AuthStore'

const auth = useAuthStore()
const userName = ref(auth.user?.name || '')
const totalEmployees = ref(0)
const loading = ref(false)
const error = ref('')

// Fetch total employees
const fetchEmployeeCount = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get('/api/employees')
    totalEmployees.value = Array.isArray(res.data) ? res.data.length : 0
  } catch (err) {
    console.error('Failed to fetch employee count:', err)
    error.value = 'Unable to load employee count'
  } finally {
    loading.value = false
  }
}

// Fetch logged-in user profile
const fetchProfile = async () => {
  if (!auth.user?.id) return
  try {
    const res = await api.get(`/employees/${auth.user.id}`)
    userName.value = res.data.employee.name
  } catch (err) {
    console.error('Failed to fetch profile:', err)
  }
}

onMounted(() => {
  fetchEmployeeCount()
  fetchProfile()
})

// Calendar logic (unchanged)
const today = new Date()
const currentYear = ref(today.getFullYear())
const currentMonth = ref(today.getMonth())
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']
const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const getDaysInMonth = (y,m) => new Date(y, m+1, 0).getDate()
const getFirstDayIndex = (y,m) => new Date(y, m, 1).getDay()
const calendarCells = computed(() => {
  const days = []
  const daysInMonth = getDaysInMonth(currentYear.value, currentMonth.value)
  const firstIndex = getFirstDayIndex(currentYear.value, currentMonth.value)
  for (let i=0;i<firstIndex;i++) days.push('')
  for (let d=1; d<=daysInMonth; d++) days.push(d)
  while (days.length < 42) days.push('')
  return days
})
const isToday = v => v === today.getDate() && currentMonth.value===today.getMonth() && currentYear.value===today.getFullYear()
const prevMonth = () => { if (currentMonth.value===0) { currentMonth.value=11; currentYear.value-- } else currentMonth.value-- }
const nextMonth = () => { if (currentMonth.value===11) { currentMonth.value=0; currentYear.value++ } else currentMonth.value++ }
</script>