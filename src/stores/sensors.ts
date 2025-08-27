import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { SensorPoint, SensorType } from '@/types/sensor'

export const useSensorsStore = defineStore('sensors', () => {
	const sensors = ref<SensorPoint[]>([])
	const selectedSensorType = ref<SensorType>('PM10')
	const loading = ref(false)
	const lastUpdate = ref('')

	const getSensorById = (id: number): SensorPoint | undefined => {
		return sensors.value.find(sensor => sensor.id === id)
	}

	const setSensors = (newSensors: SensorPoint[]) => {
		sensors.value = newSensors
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

	return {
		sensors,
		selectedSensorType,
		loading,
		lastUpdate,
		getSensorById,
		setSensors,
		setSelectedSensorType,
		setLoading,
		setLastUpdate
	}
})
