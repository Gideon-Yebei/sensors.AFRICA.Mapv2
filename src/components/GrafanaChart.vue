<template>
  <div class="grafana-chart-container">
    <!-- Chart Header -->
    <div class="flex items-center justify-between mb-4">
      <h3 class="grafana-chart-title">
        <svg class="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        {{ chartTitle }}
      </h3>
      <button @click="toggleFullscreen" class="grafana-expand-button"
        :title="isFullscreen ? 'Exit fullscreen' : 'View fullscreen'">
        <svg class="transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path v-if="!isFullscreen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 9V4.5M9 9H4.5M9 9L3.5 3.5M15 9h4.5M15 9V4.5M15 9l5.5 5.5M9 15v4.5M9 15H4.5M9 15l-5.5-5.5M15 15h4.5M15 15v4.5m0-4.5l5.5 5.5" />
        </svg>
        <span>{{ isFullscreen ? 'Exit' : 'Expand' }}</span>
      </button>
    </div>

    <!-- Chart Container -->
    <div class="relative bg-card/50 rounded-lg border border-border/50 overflow-hidden transition-all duration-300"
      :class="{
        'aspect-video': !isFullscreen,
        'grafana-fullscreen-overlay': isFullscreen
      }">
      <!-- Loading State -->
      <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center bg-card/80 z-10">
        <div class="flex flex-col items-center space-y-3 text-muted-foreground">
          <div class="grafana-loading-spinner rounded-full h-6 w-6 border-b-2 border-primary"></div>
          <span class="text-sm font-medium">Loading chart...</span>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="hasError" class="absolute inset-0 grafana-error-container z-10">
        <svg class="grafana-error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
        <span class="grafana-error-text">Failed to load chart</span>
        <button @click="retryLoad" class="grafana-error-retry">
          Retry
        </button>
      </div>

      <!-- Iframe -->
      <iframe ref="iframeRef" :src="chartUrl" class="w-full h-full grafana-iframe" :class="{
        'min-h-[400px]': !isFullscreen,
        'grafana-fullscreen-iframe': isFullscreen
      }" frameborder="0" :title="`Sensor Chart Panel ${panelId}`" @load="handleLoad" @error="handleError" />

      <!-- Fullscreen Close Button -->
      <button v-if="isFullscreen" @click="toggleFullscreen" class="grafana-fullscreen-close"
        :title="'Close fullscreen (Esc)'">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

  interface Props {
    chartUrl: string
    panelId: number
    sensorType: string
    sensorId: number
  }

  const props = defineProps<Props>()

  const iframeRef = ref<HTMLIFrameElement>()
  const isLoading = ref(true)
  const hasError = ref(false)
  const isFullscreen = ref(false)

  // Chart title mapping based on panel ID and sensor type
  const chartTitles: Record<string, Record<number, string>> = {
    PM10: {
      1: 'PM10 Concentration Trend',
      2: 'PM10 Daily Average',
      3: 'PM10 Hourly Distribution'
    },
    PM25: {
      1: 'PM2.5 Concentration Trend',
      2: 'PM2.5 Daily Average',
      3: 'PM2.5 Hourly Distribution'
    },
    Official_AQI_US: {
      2: 'AQI Trend',
      3: 'AQI Distribution'
    },
    Temperature: {
      3: 'Temperature Trend',
      4: 'Temperature Distribution'
    },
    Humidity: {
      5: 'Humidity Trend',
      6: 'Humidity Distribution'
    },
    Pressure: {
      7: 'Pressure Trend',
      8: 'Pressure Distribution'
    },
    Noise: {
      12: 'Noise Level Trend'
    }
  }

  const chartTitle = computed(() => {
    const titles = chartTitles[props.sensorType] || {}
    return titles[props.panelId] || `Sensor Chart Panel ${props.panelId}`
  })

  const toggleFullscreen = () => {
    isFullscreen.value = !isFullscreen.value

    if (isFullscreen.value) {
      // Prevent body scroll when in fullscreen
      document.body.classList.add('fullscreen-active')
      // Focus the close button for accessibility
      setTimeout(() => {
        const closeButton = document.querySelector('.grafana-fullscreen-close') as HTMLElement
        closeButton?.focus()
      }, 100)
    } else {
      // Restore body scroll
      document.body.classList.remove('fullscreen-active')
    }
  }

  const handleLoad = () => {
    isLoading.value = false
    hasError.value = false
  }

  const handleError = () => {
    isLoading.value = false
    hasError.value = true
    console.warn(`Failed to load Grafana chart for panel ${props.panelId}`)
  }

  const retryLoad = () => {
    hasError.value = false
    isLoading.value = true
    // Force reload by updating the iframe src
    if (iframeRef.value) {
      const currentSrc = iframeRef.value.src
      iframeRef.value.src = ''
      setTimeout(() => {
        if (iframeRef.value) {
          iframeRef.value.src = currentSrc
        }
      }, 100)
    }
  }

  // Keyboard accessibility
  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isFullscreen.value) {
      toggleFullscreen()
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeydown)
    document.addEventListener('touchstart', handleTouchStart, { passive: true })
    document.addEventListener('touchend', handleTouchEnd, { passive: true })
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown)
    document.removeEventListener('touchstart', handleTouchStart)
    document.removeEventListener('touchend', handleTouchEnd)
    // Ensure body scroll is restored and fullscreen class is removed
    document.body.classList.remove('fullscreen-active')
  })

  // Touch gesture support for mobile
  let touchStartY = 0
  let touchStartX = 0

  const handleTouchStart = (event: TouchEvent) => {
    touchStartY = event.touches[0].clientY
    touchStartX = event.touches[0].clientX
  }

  const handleTouchEnd = (event: TouchEvent) => {
    if (!isFullscreen.value) return

    const touchEndY = event.changedTouches[0].clientY
    const touchEndX = event.changedTouches[0].clientX
    const deltaY = touchStartY - touchEndY
    const deltaX = touchStartX - touchEndX

    // Detect swipe down gesture to exit fullscreen
    if (Math.abs(deltaY) > 100 && Math.abs(deltaX) < 50 && deltaY < 0) {
      toggleFullscreen()
    }
  }

  // Watch for fullscreen changes to handle mobile viewport
  watch(isFullscreen, (newValue) => {
    if (newValue) {
      // Prevent zoom on mobile when entering fullscreen
      const viewport = document.querySelector('meta[name=viewport]')
      if (viewport) {
        viewport.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
      }
    } else {
      // Restore normal viewport settings
      const viewport = document.querySelector('meta[name=viewport]')
      if (viewport) {
        viewport.setAttribute('content', 'width=device-width, initial-scale=1')
      }
    }
  })
</script>

<style scoped>
  .grafana-iframe {
    border-radius: 0.5rem;
    background: transparent;
  }

  /* Ensure iframe content is responsive */
  .grafana-iframe {
    min-height: 400px;
  }

  /* Fullscreen styles */
  .grafana-chart-container:has(.fixed) {
    padding: 1rem;
  }

  @media (max-width: 768px) {
    .grafana-chart-container:has(.fixed) {
      padding: 0.5rem;
    }
  }

  /* Smooth transitions for fullscreen */
  .grafana-chart-container>div {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  /* Loading animation */
  @keyframes pulse {

    0%,
    100% {
      opacity: 1;
    }

    50% {
      opacity: 0.5;
    }
  }

  .grafana-iframe {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }
</style>
