import { createRouter, createWebHistory } from 'vue-router'
import FormList from '../views/FormList.vue'
import DesignPage from '../views/DesignPage.vue'
import PreviewPage from '../views/PreviewPage.vue'

const routes = [
  {
    path: '/',
    name: 'FormList',
    component: FormList
  },
  {
    path: '/design/:id?',
    name: 'DesignPage',
    component: DesignPage
  },
  {
    path: '/preview/:id',
    name: 'PreviewPage',
    component: PreviewPage
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router