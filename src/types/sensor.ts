export interface SensorData {
  PM10?: number
  PM25?: number
  Official_AQI_US?: number
  Temperature?: number
  Humidity?: number
  Pressure?: number
  Noise?: number
  origin?: string
}

export interface SensorPoint {
  id: number
  latitude: number
  longitude: number
  data: SensorData
  date: string
  indoor: boolean
}

export type SensorType = 'PM10' | 'PM25' | 'Official_AQI_US' | 'Temperature' | 'Humidity' | 'Pressure' | 'Noise'

export interface ApiResponse {
  cells: SensorPoint[]
  timestamp: string
}

export interface MapConfig {
  center: [number, number]
  zoom: number
  minZoom: number
  maxZoom: number
  selection: SensorType
  tiles: string
  attribution: string
}

export interface ScaleOption {
  valueDomain: number[]
  colorRange: string[]
}
