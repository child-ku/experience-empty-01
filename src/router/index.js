import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../components/Dashboard.vue'
import ProjectSelector from '../components/ProjectSelector.vue'

const routes = [
  {
    path: '/',
    name: 'ProjectSelector',
    component: ProjectSelector
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    props: true
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router