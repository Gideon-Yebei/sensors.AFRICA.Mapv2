import { createRouter, createWebHistory } from 'vue-router'
import MapView from '@/views/MapView.vue'
import SensorDetailView from '@/views/SensorDetailView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'map',
      component: MapView
    },
    {
      path: '/sensor/:id',
      name: 'sensor-detail',
      component: SensorDetailView,
      props: true
    }
  ]
})

export default router
