import { ref, reactive } from 'vue'
import { defineStore } from 'pinia'
import type { SensorPoint, SensorType } from '@/types/sensor'

export const useSensorsStore = defineStore('sensors', () => {
	const sensors = ref<SensorPoint[]>([])
	const selectedSensorType = ref<SensorType>('PM10')
	const loading = ref(false)
	const lastUpdate = ref('')
  const isRefreshing = ref(false)
  const refreshInterval = ref<number | null>(null)
  const autoRefreshEnabled = ref(true)
  const refreshIntervalMs = ref(30000) // 30 seconds default

  // Reactive sensor data map for efficient lookups
  const sensorMap = reactive<Map<number, SensorPoint>>(new Map())

	const getSensorById = (id: number): SensorPoint | undefined => {
    return sensorMap.get(id) || sensors.value.find(sensor => sensor.id === id)
	}

	const setSensors = (newSensors: SensorPoint[]) => {
		sensors.value = newSensors
    // Update the reactive map
    sensorMap.clear()
    newSensors.forEach(sensor => {
      sensorMap.set(sensor.id, sensor)
    })
  }

  const updateSensor = (updatedSensor: SensorPoint) => {
    const index = sensors.value.findIndex(sensor => sensor.id === updatedSensor.id)
    if (index !== -1) {
      sensors.value[index] = { ...updatedSensor }
      sensorMap.set(updatedSensor.id, { ...updatedSensor })
    }
  }

  const updateSensors = (updatedSensors: SensorPoint[]) => {
    let hasChanges = false
    updatedSensors.forEach(updatedSensor => {
      const existingSensor = sensorMap.get(updatedSensor.id)
      if (!existingSensor || JSON.stringify(existingSensor.data) !== JSON.stringify(updatedSensor.data)) {
        updateSensor(updatedSensor)
        hasChanges = true
      }
    })
    return hasChanges
	}

	const setSelectedSensorType = (type: SensorType) => {
		selectedSensorType.value = type
	}

	const setLoading = (isLoading: boolean) => {
		loading.value = isLoading
	}

	const setLastUpdate = (update: string) => {
		lastUpdate.value = update
	}

  const setRefreshing = (refreshing: boolean) => {
    isRefreshing.value = refreshing
  }

  const setAutoRefreshEnabled = (enabled: boolean) => {
    autoRefreshEnabled.value = enabled
    if (!enabled && refreshInterval.value) {
      clearInterval(refreshInterval.value)
      refreshInterval.value = null
    }
  }

  const setRefreshInterval = (interval: number) => {
    refreshIntervalMs.value = interval
    if (refreshInterval.value) {
      clearInterval(refreshInterval.value)
      startAutoRefresh()
    }
  }

  const startAutoRefresh = () => {
    if (refreshInterval.value) {
      clearInterval(refreshInterval.value)
    }
    if (autoRefreshEnabled.value) {
      refreshInterval.value = setInterval(() => {
        refreshData()
      }, refreshIntervalMs.value)
    }
  }

  const stopAutoRefresh = () => {
    if (refreshInterval.value) {
      clearInterval(refreshInterval.value)
      refreshInterval.value = null
    }
  }

  const refreshData = async () => {
    if (isRefreshing.value) return

    try {
      setRefreshing(true)
      // This will be called by the API service
      // The actual implementation will be in the service layer
      console.log('Refreshing sensor data...')
    } catch (error) {
      console.error('Error refreshing data:', error)
    } finally {
      setRefreshing(false)
    }
  }

  const cleanup = () => {
    stopAutoRefresh()
  }

	return {
    // State
		sensors,
		selectedSensorType,
		loading,
		lastUpdate,
    isRefreshing,
    autoRefreshEnabled,
    refreshIntervalMs,
    sensorMap,

    // Getters
		getSensorById,

    // Actions
		setSensors,
    updateSensor,
    updateSensors,
		setSelectedSensorType,
		setLoading,
    setLastUpdate,
    setRefreshing,
    setAutoRefreshEnabled,
    setRefreshInterval,
    startAutoRefresh,
    stopAutoRefresh,
    refreshData,
    cleanup
	}
})
