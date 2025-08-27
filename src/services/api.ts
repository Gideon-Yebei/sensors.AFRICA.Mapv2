import type { ApiResponse, SensorData, SensorPoint, SensorType } from '@/types/sensor'
import _ from 'lodash'

// API Response Types
interface ApiNode {
  node_moved: boolean
  last_data_received_at: string
  location: {
    latitude: number
    longitude: number
    indoor: boolean
  }
  stats: ApiStat[]
}

interface ApiStat {
  value_type: string
  sensor_id?: string
  average: number
}

export class SensorsAfricaAPI {
  checkValues(obj: number | undefined, sel: SensorType): boolean {
    if (obj === undefined || typeof obj !== 'number' || isNaN(obj)) {
      return false
    }

    switch (sel) {
      case 'Humidity': {
        return obj >= 0 && obj <= 100
      }
      case 'Temperature': {
        return obj <= 70 && obj >= -50
      }
      case 'Pressure': {
        return obj >= 850 && obj < 1200
      }
      case 'PM10': {
        return obj < 1900
      }
      case 'PM25': {
        return obj < 900
      }
      case 'Official_AQI_US':
      case 'Noise': {
        return true
      }
      default: {
        return false
      }
    }
  }

  private officialAQIus(data: SensorData): { AQI: number, origin: string } {
    const aqius = (val: number, type: string): number => {
      if (val < 0) {
        return 0
      }

      const calculateAQI = (Ih: number, Il: number, Ch: number, Cl: number, C: number): number => {
        return Number.parseInt(String(((Ih - Il) / (Ch - Cl)) * (C - Cl) + Il))
      }

      if (type === 'PM10') {
        if (val <= 54) {
          return calculateAQI(50, 0, 54, 0, val)
        }
        if (val <= 154) {
          return calculateAQI(100, 51, 154, 55, val)
        }
        if (val <= 254) {
          return calculateAQI(150, 101, 254, 155, val)
        }
        if (val <= 354) {
          return calculateAQI(200, 151, 354, 255, val)
        }
        if (val <= 424) {
          return calculateAQI(300, 201, 424, 355, val)
        }
        if (val <= 504) {
          return calculateAQI(400, 301, 504, 425, val)
        }
        if (val <= 604) {
          return calculateAQI(500, 401, 604, 505, val)
        }
        return 500
      }

      if (type === 'PM25') {
        const rounded = Number(val.toFixed(1))
        if (rounded <= 12) {
          return calculateAQI(50, 0, 12, 0, rounded)
        }
        if (rounded <= 35.4) {
          return calculateAQI(100, 51, 35.4, 12.1, rounded)
        }
        if (rounded <= 55.4) {
          return calculateAQI(150, 101, 55.4, 35.5, rounded)
        }
        if (rounded <= 150.4) {
          return calculateAQI(200, 151, 150.4, 55.5, rounded)
        }
        if (rounded <= 250.4) {
          return calculateAQI(300, 201, 250.4, 150.5, rounded)
        }
        if (rounded <= 350.4) {
          return calculateAQI(400, 301, 350.4, 250.5, rounded)
        }
        if (rounded <= 500.4) {
          return calculateAQI(500, 401, 500.4, 350.5, rounded)
        }
        return 500
      }

      return 0
    }

    const P1 = data.PM10 ? aqius(data.PM10, 'PM10') : 0
    const P2 = data.PM25 ? aqius(data.PM25, 'PM25') : 0

    return P1 >= P2
      ? { AQI: P1, origin: 'PM10' }
      : { AQI: P2, origin: 'PM2.5' }
  }

  async getData(url: string, dataType: number): Promise<ApiResponse> {
    try {
      const response = await fetch(url)
      const json = await response.json()

      let timestampData = ''

      if (dataType === 1) {
        // PM data
        const cells = _.chain(json as ApiNode[])
          .filter((node: ApiNode) => node.node_moved === false)
          .map((values: ApiNode): SensorPoint => {
            if (values.last_data_received_at > timestampData) {
              timestampData = values.last_data_received_at
            }

            const id = (): number | undefined => {
              const stat = values.stats.find((s: ApiStat) => ['P1', 'P2'].includes(s.value_type))
              return stat ? Number(stat.sensor_id) : undefined
            }

            const lat = Number(values.location.latitude)
            const lng = Number(values.location.longitude)
            const date = new Date(values.last_data_received_at)
            const P1 = values.stats.find((s: ApiStat) => s.value_type === 'P1')
            const P2 = values.stats.find((s: ApiStat) => s.value_type === 'P2')

            return {
              latitude: lat,
              longitude: lng,
              id: id() || 0,
              date: date.toLocaleDateString(),
              data: {
                PM10: P1 ? Number(P1.average.toFixed(0)) : 0,
                PM25: P2 ? Number(P2.average.toFixed(0)) : 0,
              },
              indoor: values.location.indoor,
            }
          })
          .value()

        return { cells, timestamp: timestampData }
      }

      if (dataType === 2) {
        // AQI data
        const cells = _.chain(json as ApiNode[])
          .filter((node: ApiNode) => node.node_moved === false)
          .map((values: ApiNode): SensorPoint => {
            if (values.last_data_received_at > timestampData) {
              timestampData = values.last_data_received_at
            }

            const id = (): number | undefined => {
              const stat = values.stats.find((s: ApiStat) => ['P1', 'P2'].includes(s.value_type))
              return stat ? Number(stat.sensor_id) : undefined
            }

            const date = new Date(values.last_data_received_at)
            const P1 = values.stats.find((s: ApiStat) => s.value_type === 'P1')
            const P2 = values.stats.find((s: ApiStat) => s.value_type === 'P2')

            const dataIn: SensorData = {
              PM10: P1 ? P1.average : 0,
              PM25: P2 ? P2.average : 0,
            }

            const dataOut = this.officialAQIus(dataIn)

            return {
              data: {
                Official_AQI_US: dataOut.AQI,
                origin: dataOut.origin,
              },
              id: id() || 0,
              date: date.toLocaleDateString(),
              latitude: values.location.latitude,
              longitude: values.location.longitude,
              indoor: values.location.indoor,
            }
          })
          .filter((values: SensorPoint) => this.checkValues(values.data.Official_AQI_US, 'Official_AQI_US'))
          .value()

        return { cells, timestamp: timestampData }
      }

      if (dataType === 3) {
        // Temperature/Humidity/Pressure data
        const cells = _.chain(json as ApiNode[])
          .filter((node: ApiNode) => node.node_moved === false)
          .map((values: ApiNode): SensorPoint => {
            if (values.last_data_received_at > timestampData) {
              timestampData = values.last_data_received_at
            }

            const id = (): number | undefined => {
              const stat = values.stats.find((s: ApiStat) => ['humidity', 'temperature'].includes(s.value_type))
              return stat ? Number(stat.sensor_id) : undefined
            }

            const lat = Number(values.location.latitude)
            const lng = Number(values.location.longitude)
            const date = new Date(values.last_data_received_at)
            const humidity = values.stats.find((s: ApiStat) => s.value_type === 'humidity')
            const temperature = values.stats.find((s: ApiStat) => s.value_type === 'temperature')

            return {
              latitude: lat,
              longitude: lng,
              id: id() || 0,
              date: date.toLocaleDateString(),
              data: {
                Humidity: humidity ? Math.round(humidity.average) : 0,
                Temperature: temperature ? Math.round(temperature.average) : 0,
              },
              indoor: values.location.indoor,
            }
          })
          .value()

        return { cells, timestamp: timestampData }
      }

      return { cells: [], timestamp: '' }
    } catch (error) {
      throw new Error(`Problems fetching data: ${error}`)
    }
  }
}

// Real-time data service
export class RealTimeDataService {
  private refreshCallbacks: ((sensors: SensorPoint[]) => void)[] = []
  private isRunning = false
  private refreshInterval: number | null = null
  private lastFetchTime = 0
  private retryCount = 0
  private maxRetries = 3
  private baseDelay = 30000 // 30 seconds

  constructor(
    private api: SensorsAfricaAPI,
    private baseUrl: string,
    private onRefreshStart?: () => void,
    private onRefreshEnd?: () => void
  ) { }

  // Subscribe to data updates
  subscribe(callback: (sensors: SensorPoint[]) => void): () => void {
    this.refreshCallbacks.push(callback)
    return () => {
      const index = this.refreshCallbacks.indexOf(callback)
      if (index > -1) {
        this.refreshCallbacks.splice(index, 1)
      }
    }
  }

  // Start real-time updates
  start(intervalMs: number = 30000): void {
    if (this.isRunning) return

    this.isRunning = true
    console.log(`Starting real-time data updates every ${intervalMs}ms`)

    const runUpdate = async () => {
      try {
        if (this.onRefreshStart) this.onRefreshStart()
        await this.fetchAndUpdate()
        this.retryCount = 0 // Reset retry count on success
      } catch (error) {
        console.error('Real-time update failed:', error)
        this.retryCount++

        if (this.retryCount >= this.maxRetries) {
          console.warn(`Max retries (${this.maxRetries}) reached, stopping real-time updates`)
          this.stop()
          return
        }

        // Exponential backoff for retries
        const delay = this.baseDelay * Math.pow(2, this.retryCount - 1)
        console.log(`Retrying in ${delay}ms...`)
        setTimeout(runUpdate, delay)
        return
      } finally {
        if (this.onRefreshEnd) this.onRefreshEnd()
      }

      // Schedule next update if still running
      if (this.isRunning) {
        this.refreshInterval = window.setTimeout(runUpdate, intervalMs)
      }
    }

    // Start immediately
    runUpdate()
  }

  // Stop real-time updates
  stop(): void {
    this.isRunning = false
    if (this.refreshInterval) {
      clearTimeout(this.refreshInterval)
      this.refreshInterval = null
    }
    console.log('Stopped real-time data updates')
  }

  // Manual refresh
  async refresh(): Promise<SensorPoint[]> {
    try {
      if (this.onRefreshStart) this.onRefreshStart()
      return await this.fetchAndUpdate()
    } finally {
      if (this.onRefreshEnd) this.onRefreshEnd()
    }
  }

  // Check if service is running
  isActive(): boolean {
    return this.isRunning
  }

  // Get time since last update
  getTimeSinceLastUpdate(): number {
    return Date.now() - this.lastFetchTime
  }

  private async fetchAndUpdate(): Promise<SensorPoint[]> {
    const endpoint = `${this.baseUrl}/v2/nodes/list-nodes/?format=json`

    // Fetch all data types
    const [pmResult, aqiResult, thpResult] = await Promise.allSettled([
      this.api.getData(endpoint, 1), // PM data
      this.api.getData(endpoint, 2), // AQI data
      this.api.getData(endpoint, 3), // THP data
    ])

    const allSensors: SensorPoint[] = []

    // Process PM data
    if (pmResult.status === 'fulfilled') {
      allSensors.push(...pmResult.value.cells)
    } else {
      console.warn('Failed to fetch PM data:', pmResult.reason)
    }

    // Process AQI data
    if (aqiResult.status === 'fulfilled') {
      allSensors.push(...aqiResult.value.cells)
    } else {
      console.warn('Failed to fetch AQI data:', aqiResult.reason)
    }

    // Process THP data
    if (thpResult.status === 'fulfilled') {
      allSensors.push(...thpResult.value.cells)
    } else {
      console.warn('Failed to fetch THP data:', thpResult.reason)
    }

    // Combine and deduplicate sensors
    const uniqueSensors = this.mergeSensorData(allSensors)
    this.lastFetchTime = Date.now()

    // Notify subscribers
    this.refreshCallbacks.forEach(callback => {
      try {
        callback(uniqueSensors)
      } catch (error) {
        console.error('Error in refresh callback:', error)
      }
    })

    return uniqueSensors
  }

  private mergeSensorData(sensors: SensorPoint[]): SensorPoint[] {
    const sensorMap = new Map<number, SensorPoint>()

    sensors.forEach(sensor => {
      const existing = sensorMap.get(sensor.id)
      if (existing) {
        // Merge data from multiple sources
        sensorMap.set(sensor.id, {
          ...existing,
          ...sensor,
          data: {
            ...existing.data,
            ...sensor.data
          }
        })
      } else {
        sensorMap.set(sensor.id, sensor)
      }
    })

    return Array.from(sensorMap.values())
  }
}

export const sensorsAfricaAPI = new SensorsAfricaAPI()
