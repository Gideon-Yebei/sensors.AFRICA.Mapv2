import { createRouter, createWebHistory } from 'vue-router'
import MapView from '@/views/MapView.vue'
import SensorDetailView from '@/views/SensorDetailView.vue'
// Import NProgress for page loading progress bar
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

// NProgress configuration
NProgress.configure({
  showSpinner: false,
  trickleSpeed: 200,
  easing: 'ease',
  speed: 500,
  minimum: 0.1,
})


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

router.beforeEach((_to, _from, next) => {
  // Start NProgress on route change
  NProgress.start()
  next()
})

router.afterEach(() => {
  // Complete NProgress after route change
  NProgress.done()
})

export default router
