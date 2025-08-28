<template>
  <div class="h-screen w-screen relative overflow-hidden">
    <!-- Map container with theme-aware background -->
    <div ref="mapContainer" class="h-full w-full transition-colors duration-300" :class="mapContainerClasses"></div>

    <!-- Loading overlay -->
    <div v-if="loading" class="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-card border border-border rounded-lg p-4 shadow-lg">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p class="mt-2 text-sm text-muted-foreground">Loading sensors...</p>
      </div>
    </div>

    <!-- Sensor type selector - Bottom Left -->
    <div class="fixed bottom-4 left-4 z-50 animate-in slide-in-from-left duration-300">
      <div class="bg-card/95 backdrop-blur-md border border-border rounded-lg p-3 shadow-xl">
        <label class="block text-xs font-medium text-muted-foreground mb-2">Sensor Type</label>
        <select v-model="selectedSensorType" @change="handleSensorTypeChange"
          class="w-full bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent text-foreground transition-colors hover:bg-accent hover:text-accent-foreground">
          <option value="PM10">PM10 (μg/m³)</option>
          <option value="PM25">PM2.5 (μg/m³)</option>
          <option value="Official_AQI_US">AQI US</option>
          <option value="Temperature">Temperature (°C)</option>
          <option value="Humidity">Humidity (%)</option>
        </select>
      </div>
    </div>

    <!-- Last update info - Top Center -->
    <div v-if="lastUpdate"
      class="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-top duration-300">
      <div class="bg-card/95 backdrop-blur-md border border-border rounded-lg px-3 py-2 shadow-xl">
        <div class="flex items-center space-x-2">
          <button @click="manualRefresh" class="p-1 rounded-md hover:bg-accent transition-colors"
            :disabled="isRefreshing" title="Refresh data">
            <svg class="w-3 h-3" :class="{ 'animate-spin': isRefreshing }" fill="none" stroke="currentColor"
              viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <div v-if="isRefreshing" class="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <div v-else class="w-2 h-2 bg-green-500 rounded-full"></div>
          <span class="text-sm text-muted-foreground">
            {{ isRefreshing ? 'Updating...' : `Updated: ${lastUpdate}` }}
          </span>
        </div>
      </div>
    </div>

    <!-- Top Right Controls -->
    <div class="fixed top-4 right-4 z-50 flex flex-col space-y-3">
      <!-- Map Style Selector -->
      <div class="relative group">
        <!-- Tooltip -->
        <div v-if="showStyleTooltip"
          class="absolute bottom-full right-0 mb-3 px-4 py-2 bg-popover border border-border rounded-lg shadow-xl text-popover-foreground text-sm whitespace-nowrap transition-all duration-200"
          :class="{ 'opacity-100 translate-y-0': showStyleTooltip, 'opacity-0 translate-y-1': !showStyleTooltip }">
          Map Style
          <!-- Arrow -->
          <div
            class="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-popover">
          </div>
        </div>

        <!-- Style Selector Button -->
        <div
          class="group relative bg-card/95 backdrop-blur-md border border-border rounded-xl shadow-xl p-2 transition-all duration-300 hover:bg-card hover:shadow-2xl hover:scale-105 focus-within:ring-4 focus-within:ring-ring/20">
          <div class="flex items-center space-x-2">
            <span class="text-lg transition-all duration-300 group-hover:scale-110">{{ getCurrentStyleIcon() }}</span>
            <select v-model="selectedMapStyle" @change="handleMapStyleChange" @mouseenter="showStyleTooltip = true"
              @mouseleave="showStyleTooltip = false"
              class="bg-transparent text-sm font-medium text-foreground border-none outline-none cursor-pointer hover:text-primary transition-colors focus:text-primary">
              <option v-for="style in mapStyles" :key="style.value" :value="style.value">
                {{ style.label }}
              </option>
            </select>
          </div>

          <!-- Subtle glow effect -->
          <div
            class="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-sm">
          </div>
        </div>
      </div>

      <!-- Reset View Button -->
      <div class="relative group">
        <button @click="resetView"
          class="group relative flex items-center justify-center w-14 h-14 rounded-xl shadow-xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-ring/20 active:scale-95"
          :class="'bg-card/95 backdrop-blur-md border border-border hover:bg-card hover:shadow-2xl'">
          <span class="text-2xl transition-all duration-300 group-hover:scale-110 group-active:scale-95">
            🗺️
          </span>
        </button>
      </div>

      <!-- Theme Toggle Button -->
      <div class="relative group">
        <!-- Tooltip -->
        <div v-if="showThemeTooltip"
          class="absolute bottom-full right-0 mb-3 px-4 py-2 bg-popover border border-border rounded-lg shadow-xl text-popover-foreground text-sm whitespace-nowrap transition-all duration-200"
          :class="{ 'opacity-100 translate-y-0': showThemeTooltip, 'opacity-0 translate-y-1': !showThemeTooltip }">
          {{ themeTooltipText }}
          <!-- Arrow -->
          <div
            class="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-popover">
          </div>
        </div>

        <!-- Theme Toggle Button -->
        <button @click="toggleTheme" @mouseenter="showThemeTooltip = true" @mouseleave="showThemeTooltip = false"
          class="group relative flex items-center justify-center w-14 h-14 rounded-xl shadow-xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-ring/20 active:scale-95"
          :class="themeButtonClasses">
          <!-- Icon with smooth transition -->
          <span class="text-2xl transition-all duration-300 group-hover:scale-110 group-active:scale-95">
            {{ themeIcon }}
          </span>

          <!-- Ripple effect -->
          <div
            class="absolute inset-0 rounded-xl bg-current opacity-0 group-active:opacity-10 transition-opacity duration-200 animate-ping">
          </div>

          <!-- Subtle glow effect -->
          <div
            class="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/20 to-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-sm">
          </div>
        </button>

        <!-- Pulse indicator for system theme -->
        <div v-if="themeStore.theme === 'system'"
          class="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full animate-pulse">
          <div class="absolute inset-0 bg-primary rounded-full animate-ping"></div>
        </div>
      </div>
    </div>

    <!-- Legend - Bottom Right -->
    <div class="fixed bottom-4 right-4 z-50 animate-in slide-in-from-right duration-500 delay-200">
      <div class="bg-card/95 backdrop-blur-md border border-border rounded-lg p-3 shadow-xl">
        <h4 class="text-sm font-semibold mb-3 text-foreground flex items-center">
          <span class="w-3 h-3 bg-primary rounded-full mr-2"></span>
          {{ selectedSensorType }} Legend
        </h4>
        <div class="space-y-2">
          <div v-for="(color, index) in getLegendColors()" :key="index" class="flex items-center space-x-2 text-xs">
            <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: color }"></div>
            <span class="text-muted-foreground">{{ getLegendLabels()[index] }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, watch } from 'vue'
  import { useSensorsStore } from '@/stores/sensors'
  import { useThemeStore } from '@/stores/theme'
  import { sensorsAfricaAPI, RealTimeDataService } from '@/services/api'
  import { useMap } from '@/composables/useMap'
  import type { SensorType } from '@/types/sensor'

  const sensorsStore = useSensorsStore()
  const themeStore = useThemeStore()

  // Use the OpenLayers composable
  const { mapContainer, initializeMap, updateSensorMarkers, fitToView, resetView, switchMapStyle, getMapStyles, currentMapStyle } = useMap()

  const loading = ref(false)
  const selectedSensorType = ref<SensorType>('PM10')
  const showStyleTooltip = ref(false)
  const showThemeTooltip = ref(false)
  const isRefreshing = computed(() => sensorsStore.isRefreshing)
  const lastUpdate = computed(() => sensorsStore.lastUpdate)

  // Map style state
  const selectedMapStyle = ref(currentMapStyle.value)
  const mapStyles = ref(getMapStyles())

  // Map container classes for theme-aware background
  const mapContainerClasses = computed(() => {
    return themeStore.appliedTheme === 'dark'
      ? 'bg-slate-900'
      : 'bg-slate-100'
  })

  // Theme toggle computed properties
  const themeIcon = computed(() => themeStore.getThemeIcon(themeStore.theme))
  const themeTooltipText = computed(() => themeStore.getThemeTooltip(themeStore.theme))

  const themeButtonClasses = computed(() => {
    const baseClasses = 'bg-card/95 backdrop-blur-md border border-border hover:bg-card hover:shadow-2xl'

    const themeSpecificClasses = {
      light: 'hover:shadow-yellow-500/25',
      dark: 'hover:shadow-blue-500/25',
      system: 'hover:shadow-purple-500/25'
    }

    return `${baseClasses} ${themeSpecificClasses[themeStore.theme]}`
  })

  // Handle sensor type change
  const handleSensorTypeChange = () => {
    sensorsStore.setSelectedSensorType(selectedSensorType.value)
    updateSensorMarkers(selectedSensorType.value)
  }

  // Handle map style change
  const handleMapStyleChange = () => {
    switchMapStyle(selectedMapStyle.value)
  }

  // Get current style icon
  const getCurrentStyleIcon = () => {
    const style = mapStyles.value.find(s => s.value === selectedMapStyle.value)
    return style?.icon || '🗺️'
  }

  // Manual refresh function
  const manualRefresh = async () => {
    if (isRefreshing.value) return

    try {
      await fetchSensorData()
    } catch (error) {
      console.error('Manual refresh failed:', error)
    }
  }

  // Theme toggle functionality
  const toggleTheme = () => {
    themeStore.cycleTheme()
    // Hide tooltip after toggle
    setTimeout(() => {
      showThemeTooltip.value = false
    }, 200)
  }

  // Fetch sensor data
  const fetchSensorData = async () => {
    try {
      loading.value = true
      const baseUrl = import.meta.env.VITE_APP_API_BASE_URL
      if (!baseUrl) {
        console.error('VITE_APP_API_BASE_URL is not defined')
        return
      }

      const endpoint = `${baseUrl}/v2/nodes/list-nodes/?format=json`

      // Fetch PM data
      const pmResult = await sensorsAfricaAPI.getData(endpoint, 1)
      const pmData = pmResult.cells

      // Fetch AQI data
      const aqiResult = await sensorsAfricaAPI.getData(endpoint, 2)
      const aqiData = aqiResult.cells

      // Fetch THP data
      const thpResult = await sensorsAfricaAPI.getData(endpoint, 3)
      const thpData = thpResult.cells

      // Combine all sensors
      const allSensors = [...pmData, ...aqiData, ...thpData]

      // Remove duplicates by ID
      const uniqueSensors = allSensors.filter((sensor, index, self) =>
        index === self.findIndex(s => s.id === sensor.id)
      )

      sensorsStore.setSensors(uniqueSensors)

      // Update last update time
      const timestamps = [pmResult.timestamp, aqiResult.timestamp, thpResult.timestamp]
        .filter(t => t)
        .sort()
        .reverse()

      if (timestamps.length > 0) {
        const date = new Date(timestamps[0])
        sensorsStore.setLastUpdate(date.toLocaleTimeString())
      }

      updateSensorMarkers(selectedSensorType.value)
    } catch (error) {
      console.error('Error fetching sensor data:', error)
    } finally {
      loading.value = false
    }
  }

  // Setup real-time data updates
  const setupRealTimeUpdates = () => {
    const baseUrl = import.meta.env.VITE_APP_API_BASE_URL
    if (!baseUrl) {
      console.error('VITE_APP_API_BASE_URL is not defined, skipping real-time updates')
      return
    }

    // Create real-time service with store integration
    const realTimeService = new RealTimeDataService(
      sensorsAfricaAPI,
      baseUrl,
      () => sensorsStore.setRefreshing(true), // onRefreshStart
      () => sensorsStore.setRefreshing(false) // onRefreshEnd
    )

    // Subscribe to data updates
    const unsubscribe = realTimeService.subscribe((updatedSensors) => {
      const hasChanges = sensorsStore.updateSensors(updatedSensors)

      if (hasChanges) {
        // Update last update time
        sensorsStore.setLastUpdate(new Date().toLocaleTimeString())

        // Update map markers with new data
        updateSensorMarkers(selectedSensorType.value)

        console.log(`Updated ${updatedSensors.length} sensors`)
      }
    })

    // Start real-time updates (30 second interval)
    realTimeService.start(sensorsStore.refreshIntervalMs)

    // Store service reference for cleanup
    const serviceRef = { stop: () => realTimeService.stop() }
      ; (window as Window & { realTimeService?: typeof serviceRef }).realTimeService = serviceRef

    return () => {
      unsubscribe()
      realTimeService.stop()
    }
  }

  // Get legend colors for current sensor type
  const getLegendColors = () => {
    const colors: Record<SensorType, string[]> = {
      PM10: ['#00796B', '#F9A825', '#E65100', '#DD2C00', '#960084'],
      PM25: ['#00796B', '#F9A825', '#E65100', '#DD2C00', '#960084'],
      Official_AQI_US: ['#00E400', '#FFFF00', '#FF7E00', '#FF0000', '#7E0023'],
      Temperature: ['#4050B0', '#5679f9', '#55cbd9', '#a2cf4a', '#fedb64', '#fe8f52', '#e6380f'],
      Humidity: ['#c41a0a', '#f47a0b', '#f4e60b', '#aff474', '#6dbcff', '#00528f'],
      Pressure: ['#dd2e97', '#6b3b8f', '#2979b9', '#02B9ed', '#13ae52', '#c9d841', '#fad635', '#f0a03d', '#892725'],
      Noise: ['#00528f', '#6dbcff', '#aff474', '#f4e60b', '#f47a0b', '#c41a0a'],
    }
    return colors[selectedSensorType.value] || []
  }

  // Get legend labels
  const getLegendLabels = () => {
    const labels: Record<SensorType, string[]> = {
      PM10: ['Good', 'Moderate', 'Unhealthy', 'Very Unhealthy', 'Hazardous'],
      PM25: ['Good', 'Moderate', 'Unhealthy', 'Very Unhealthy', 'Hazardous'],
      Official_AQI_US: ['Good', 'Moderate', 'Unhealthy', 'Very Unhealthy', 'Hazardous'],
      Temperature: ['-20°C', '-10°C', '0°C', '10°C', '20°C', '30°C', '40°C'],
      Humidity: ['0%', '20%', '40%', '60%', '80%', '100%'],
      Pressure: ['926', '948', '970', '992', '1013', '1035', '1057', '1079', '1100'],
      Noise: ['0dB', '20dB', '40dB', '60dB', '80dB', '100dB'],
    }
    return labels[selectedSensorType.value] || []
  }

  // Watch for sensor type changes
  watch(selectedSensorType, () => {
    handleSensorTypeChange()
  })

  // Watch for theme changes
  watch(() => themeStore.appliedTheme, () => {
    console.log('Theme changed to:', themeStore.appliedTheme)
    // Map style is automatically updated by useMap composable watcher
  })

  // Sync selectedMapStyle with currentMapStyle from composable
  watch(currentMapStyle, (newStyle) => {
    selectedMapStyle.value = newStyle
  })

  // Initialize on mount
  import { onMounted, onUnmounted } from 'vue'

  onMounted(async () => {
    themeStore.initializeTheme()
    initializeMap()
    await fetchSensorData()
    fitToView()

    // Setup real-time updates
    const cleanupRealtime = setupRealTimeUpdates()

    // Cleanup on unmount
    onUnmounted(() => {
      if (cleanupRealtime) cleanupRealtime()
    })
  })
</script>
