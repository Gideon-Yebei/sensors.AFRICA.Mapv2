<template>
  <div class="min-h-screen bg-background text-foreground">
    <!-- Breadcrumb -->
    <div class="bg-card/95 backdrop-blur-sm shadow-sm border-b border-border sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="py-4">
          <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
            <button @click="goBack"
              class="group flex items-center hover:text-foreground transition-colors duration-200">
              <svg class="w-4 h-4 mr-1 transition-transform group-hover:-translate-x-1" fill="none"
                stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
              <span class="font-medium">Back to Map</span>
            </button>
          </nav>
        </div>
      </div>
    </div>

    <!-- Main content -->
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="sensor" class="space-y-8">
        <!-- Header Card -->
        <div
          class="bg-card border border-border rounded-xl shadow-sm p-6 animate-in fade-in slide-in-from-top duration-500">
          <div class="flex items-start justify-between">
            <div class="space-y-2">
              <h1 class="text-3xl font-bold text-foreground">Sensor #{{ sensor.id }}</h1>
              <div class="flex items-center space-x-4 text-muted-foreground">
                <div class="flex items-center space-x-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{{ sensor.latitude.toFixed(4) }}, {{ sensor.longitude.toFixed(4) }}</span>
                </div>
                <div class="flex items-center space-x-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{{ sensor.date }}</span>
                </div>
                <div class="flex items-center space-x-1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span>{{ sensor.indoor ? 'Indoor' : 'Outdoor' }}</span>
                </div>
              </div>
            </div>
            <div class="text-right space-y-2">
              <div class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                :class="sensor.indoor ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'">
                {{ sensor.indoor ? '🏠 Indoor' : '🌳 Outdoor' }}
              </div>
              <!-- Real-time update indicator -->
              <div v-if="isRefreshing" class="flex items-center space-x-1 text-xs text-muted-foreground">
                <div class="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span>Updating...</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Sensor Data Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <!-- PM10 -->
          <div v-if="sensor.data.PM10 !== undefined"
            class="group bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-xl p-6 hover:shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-left delay-100">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-blue-900 dark:text-blue-100">PM10</h3>
              <div
                class="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-sm font-bold">PM</span>
              </div>
            </div>
            <p class="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">{{ sensor.data.PM10 }}</p>
            <p class="text-sm text-blue-700 dark:text-blue-300">μg/m³</p>
            <div class="mt-3 w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
              <div class="bg-blue-500 h-2 rounded-full transition-all duration-500"
                :style="{ width: Math.min((sensor.data.PM10 / 100) * 100, 100) + '%' }"></div>
            </div>
          </div>

          <!-- PM2.5 -->
          <div v-if="sensor.data.PM25 !== undefined"
            class="group bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/10 border border-green-200 dark:border-green-800 rounded-xl p-6 hover:shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-left delay-200">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-green-900 dark:text-green-100">PM2.5</h3>
              <div
                class="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-sm font-bold">PM</span>
              </div>
            </div>
            <p class="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">{{ sensor.data.PM25 }}</p>
            <p class="text-sm text-green-700 dark:text-green-300">μg/m³</p>
            <div class="mt-3 w-full bg-green-200 dark:bg-green-800 rounded-full h-2">
              <div class="bg-green-500 h-2 rounded-full transition-all duration-500"
                :style="{ width: Math.min((sensor.data.PM25 / 50) * 100, 100) + '%' }"></div>
            </div>
          </div>

          <!-- AQI US -->
          <div v-if="sensor.data.Official_AQI_US !== undefined"
            class="group bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/10 border border-purple-200 dark:border-purple-800 rounded-xl p-6 hover:shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-left delay-300">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-purple-900 dark:text-purple-100">AQI US</h3>
              <div
                class="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-sm font-bold">AQI</span>
              </div>
            </div>
            <p class="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">{{ sensor.data.Official_AQI_US }}
            </p>
            <p class="text-sm text-purple-700 dark:text-purple-300 mb-2">
              {{ getAQICategory(sensor.data.Official_AQI_US) }}</p>
            <p v-if="sensor.data.origin" class="text-xs text-purple-600 dark:text-purple-400">Based on
              {{ sensor.data.origin }}</p>
          </div>

          <!-- Temperature -->
          <div v-if="sensor.data.Temperature !== undefined"
            class="group bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/10 border border-red-200 dark:border-red-800 rounded-xl p-6 hover:shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-right delay-100">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-red-900 dark:text-red-100">Temperature</h3>
              <div
                class="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-lg">🌡️</span>
              </div>
            </div>
            <p class="text-3xl font-bold text-red-600 dark:text-red-400 mb-1">{{ sensor.data.Temperature }}</p>
            <p class="text-sm text-red-700 dark:text-red-300">°C</p>
          </div>

          <!-- Humidity -->
          <div v-if="sensor.data.Humidity !== undefined"
            class="group bg-gradient-to-br from-cyan-50 to-cyan-100 dark:from-cyan-950/20 dark:to-cyan-900/10 border border-cyan-200 dark:border-cyan-800 rounded-xl p-6 hover:shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-right delay-200">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-cyan-900 dark:text-cyan-100">Humidity</h3>
              <div
                class="w-10 h-10 bg-cyan-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-lg">💧</span>
              </div>
            </div>
            <p class="text-3xl font-bold text-cyan-600 dark:text-cyan-400 mb-1">{{ sensor.data.Humidity }}</p>
            <p class="text-sm text-cyan-700 dark:text-cyan-300">%</p>
          </div>

          <!-- Pressure -->
          <div v-if="sensor.data.Pressure !== undefined"
            class="group bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-xl p-6 hover:shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-right delay-300">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-orange-900 dark:text-orange-100">Pressure</h3>
              <div
                class="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-lg">📊</span>
              </div>
            </div>
            <p class="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">{{ sensor.data.Pressure }}</p>
            <p class="text-sm text-orange-700 dark:text-orange-300">hPa</p>
          </div>

          <!-- Noise -->
          <div v-if="sensor.data.Noise !== undefined"
            class="group bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-700/30 border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-bottom delay-100">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Noise</h3>
              <div
                class="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-lg">🔊</span>
              </div>
            </div>
            <p class="text-3xl font-bold text-gray-600 dark:text-gray-400 mb-1">{{ sensor.data.Noise }}</p>
            <p class="text-sm text-gray-700 dark:text-gray-300">dBA</p>
          </div>
        </div>

        <!-- Grafana Charts Section -->
        <div v-if="sensor && grafanaUrl"
          class="bg-card border border-border rounded-xl shadow-sm p-6 animate-in fade-in slide-in-from-bottom duration-500 delay-300">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-semibold text-foreground flex items-center">
              <svg class="w-5 h-5 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Sensor Charts
            </h2>
            <div class="text-sm text-muted-foreground">
              Last 24 hours
            </div>
          </div>

          <div class="space-y-4">
            <!-- Dynamic Charts -->
            <div v-for="chart in chartUrls" :key="chart.panelId"
              class="bg-card/50 rounded-lg p-4 border border-border/50">
              <div class="aspect-video w-full relative">
                <iframe :src="chart.url" class="w-full h-full rounded-md border border-border/50 grafana-iframe"
                  frameborder="0" :title="`Sensor Chart Panel ${chart.panelId}`" @load="onIframeLoad"
                  @error="onIframeError"></iframe>
                <div v-if="iframeLoading"
                  class="absolute inset-0 flex items-center justify-center bg-card/80 rounded-md">
                  <div class="flex items-center space-x-2 text-muted-foreground">
                    <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span class="text-sm">Loading chart...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- No data message -->
        <div v-if="!hasData" class="text-center py-12 animate-in fade-in duration-500">
          <div class="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p class="text-muted-foreground text-lg">No sensor data available</p>
        </div>
      </div>

      <!-- Sensor not found -->
      <div v-else
        class="bg-card border border-border rounded-xl shadow-sm p-8 text-center animate-in fade-in duration-500">
        <div class="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-foreground mb-4">Sensor Not Found</h1>
        <p class="text-muted-foreground mb-6">The requested sensor could not be found.</p>
        <button @click="goBack"
          class="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm">
          Back to Map
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useSensorsStore } from '@/stores/sensors'
  import type { SensorPoint } from '@/types/sensor'
  import { panelIDs } from '@/utils/config'

  const route = useRoute()
  const router = useRouter()
  const sensorsStore = useSensorsStore()

  const sensor = ref<SensorPoint | null>(null)
  const iframeLoading = ref(true)
  const isRefreshing = computed(() => sensorsStore.isRefreshing)

  const sensorId = computed(() => {
    const id = route.params.id
    return typeof id === 'string' ? parseInt(id, 10) : null
  })

  const hasData = computed(() => {
    if (!sensor.value) return false
    return Object.values(sensor.value.data).some(value =>
      value !== undefined && value !== null && value !== 0
    )
  })

  // Grafana configuration
  const grafanaUrl = computed(() => {
    const baseUrl = import.meta.env.VITE_APP_GRAFANA_URL
    return baseUrl ? `${baseUrl}/d-solo/2aa4b9d0-1c40-448e-a32b-271790875fed/pm-data` : null
  })

  // Get all available chart URLs for the sensor
  const chartUrls = computed(() => {
    if (!grafanaUrl.value || !sensor.value) return []

    const sensorId = sensor.value.id
    // Determine sensor type from available data (excluding 'origin')
    const availableTypes: (keyof SensorPoint['data'])[] = ['PM10', 'PM25', 'Official_AQI_US', 'Temperature', 'Humidity', 'Pressure', 'Noise']
    const sensorType = availableTypes.find(type => sensor.value!.data[type] !== undefined && sensor.value!.data[type] !== null) as keyof typeof panelIDs || 'PM10'

    const panels = panelIDs[sensorType] || []
    const now = Date.now()
    const from = now - (24 * 60 * 60 * 1000) // 24 hours ago
    const to = now

    return panels
      .filter(panelId => panelId > 0) // Filter out invalid panel IDs (like 0)
      .map(panelId => ({
        url: `${grafanaUrl.value}?orgId=1&from=${from}&to=${to}&timezone=browser&var-sensor_id=${sensorId}&var-hours=24&theme=dark&panelId=${panelId}&__feature.dashboardSceneSolo=true`,
        panelId
      }))
  })

  // Keep backward compatibility for existing computed properties
  // const primaryChartUrl = computed(() => chartUrls.value[0]?.url || null)
  // const secondaryChartUrl = computed(() => chartUrls.value[1]?.url || null)

  const goBack = () => {
    router.push('/')
  }

  const getAQICategory = (aqi: number): string => {
    if (aqi <= 50) return 'Good'
    if (aqi <= 100) return 'Moderate'
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups'
    if (aqi <= 200) return 'Unhealthy'
    if (aqi <= 300) return 'Very Unhealthy'
    return 'Hazardous'
  }

  const onIframeLoad = () => {
    iframeLoading.value = false
  }

  const onIframeError = () => {
    iframeLoading.value = false
    console.warn('Failed to load Grafana chart')
  }

  onMounted(() => {
    if (sensorId.value !== null) {
      sensor.value = sensorsStore.getSensorById(sensorId.value) || null
    }
  })

  // Watch for sensor data changes in the store
  watch(() => sensorsStore.sensors, (newSensors) => {
    if (sensorId.value !== null) {
      const updatedSensor = newSensors.find(s => s.id === sensorId.value)
      if (updatedSensor && sensor.value) {
        // Check if data actually changed
        const hasDataChanged = JSON.stringify(sensor.value.data) !== JSON.stringify(updatedSensor.data)
        if (hasDataChanged) {
          sensor.value = { ...updatedSensor }
          console.log(`Sensor ${sensorId.value} data updated`)

          // Refresh Grafana charts by updating the URLs
          iframeLoading.value = true
          setTimeout(() => {
            iframeLoading.value = false
          }, 1000)
        }
      }
    }
  }, { deep: true })
</script>
