import { createRouter, createWebHistory } from 'vue-router'
import DataSourceConfig from '../views/DataSourceConfig.vue'
import ReportDesigner from '../views/ReportDesigner.vue'

const routes = [
  {
    path: '/',
    name: 'DataSourceConfig',
    component: DataSourceConfig
  },
  {
    path: '/designer',
    name: 'ReportDesigner',
    component: ReportDesigner
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router