import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../components/Layout.vue'

// Views
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Onboarding from '../views/Onboarding.vue'
import ConfirmOnboardingHR from '../views/ConfirmOnboardingHR.vue'
import ConfirmOnboardingIT from '../views/ConfirmOnboardingIT.vue'
import Deboarding from '../views/Deboarding.vue';
import Dashboard from '../views/Dashboard.vue'
import EmployeeDirectory from '../views/EmployeeDirectory.vue'
import Profile from '../views/Profile.vue'
import LearningCenter from '../views/LearningCenter.vue'
import Devices from '../views/Devices.vue'
import Tickets from '../views/Tickets.vue'
import { useAuthStore } from '../store/AuthStore'
import Unauthorized from '../views/Unauthorized.vue'


const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: Login },
  { path: '/unauthorized', name: 'Unauthorized', component: Unauthorized },
  { path: '/',component: Layout, meta: { requiresAuth: true },
    children: [
      { path: 'home', name: 'Home', component: Home },
      { path: 'profile', name: 'Profile', component: Profile },
      { path: 'learning', name: 'LearningCenter', component: LearningCenter },
      { path: 'dashboard', name: 'Dashboard', component: Dashboard, meta: { roles: ['Admin', 'IT', 'HR'] } },
      { path: 'directory', name: 'EmployeeDirectory', component: EmployeeDirectory, meta: { roles: ['Admin', 'HR', 'IT', 'Employee'] } },
      { path: 'devices', name: 'Devices', component: Devices, meta: { roles: ['Admin', 'IT', 'HR'] } },
      { path: 'tickets', name: 'Tickets', component: Tickets, meta: { roles: ['Admin', 'IT'] } },
      { path: 'onboarding', name: 'Onboarding', component: Onboarding, meta: { roles: ['Admin', 'HR'] } },
      { path: 'deboarding', name: 'Deboarding', component: Deboarding, meta: { roles: ['Admin', 'HR'] } },
      { path: 'confirm-onboarding-HR', name: 'ConfirmOnboardingHR', component: ConfirmOnboardingHR, meta: { roles: ['HR'] } },
      { path: 'confirm-onboarding-IT', name: 'ConfirmOnboardingIT', component: ConfirmOnboardingIT, meta: { roles: ['IT'] } },
      { path: 'settings', name: 'Settings', component: () => import('../views/Settings.vue'), meta: { roles: ['Admin','HR','IT','Employee'] } }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

//  Navigation Guard
router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  const isLoggedIn = !!auth.token
  const userRole = auth.role

  console.log('🧪 isLoggedIn:', isLoggedIn)
  console.log('🧪 userRole:', userRole)
  console.log('🧪 route.meta.roles:', to.meta.roles)

  if (to.meta.requiresAuth && !isLoggedIn) {
    console.warn('🚫 Not logged in')
    return next('/login')
  }

  if (to.meta.roles && !to.meta.roles.includes(userRole)) {
    console.warn('🚫 Access denied for role:', userRole)
    return next('/unauthorized')
  }

  next()
})


export default router
