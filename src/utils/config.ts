import type { MapConfig, ScaleOption, SensorType } from '@/types/sensor'

export const mapConfig: MapConfig = {
  center: [-4.46, 19.54],
  zoom: 4,
  minZoom: 2,
  maxZoom: 16,
  selection: 'PM10',
  tiles: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: 'Map data © <a href="https://openstreetmap.org">OpenStreetMap</a> contributors',
}

export const scaleOptions: Record<SensorType, ScaleOption> = {
  PM10: {
    valueDomain: [20, 40, 60, 100, 500],
    colorRange: ['#00796B', '#F9A825', '#E65100', '#DD2C00', '#960084'],
  },
  PM25: {
    valueDomain: [10, 20, 40, 60, 100],
    colorRange: ['#00796B', '#F9A825', '#E65100', '#DD2C00', '#960084'],
  },
  Official_AQI_US: {
    valueDomain: [0, 50, 100, 150, 200, 300],
    colorRange: ['#00E400', '#FFFF00', '#FF7E00', '#FF0000', 'rgb(143, 63, 151)', '#7E0023'],
  },
  Temperature: {
    valueDomain: [-20, -10, 0, 10, 20, 30, 40],
    colorRange: ['#4050B0', '#5679f9', '#55cbd9', '#a2cf4a', '#fedb64', '#fe8f52', '#e6380f'],
  },
  Humidity: {
    valueDomain: [0, 20, 40, 60, 80, 100],
    colorRange: ['#c41a0a', '#f47a0b', '#f4e60b', '#aff474', '#6dbcff', '#00528f'],
  },
  Pressure: {
    valueDomain: [926, 947.75, 969.5, 991.25, 1013, 1034.75, 1056.5, 1078.25, 1100],
    colorRange: ['#dd2e97', '#6b3b8f', '#2979b9', '#02B9ed', '#13ae52', '#c9d841', '#fad635', '#f0a03d', '#892725'],
  },
  Noise: {
    valueDomain: [0, 20, 40, 60, 80, 100],
    colorRange: ['#00528f', '#6dbcff', '#aff474', '#f4e60b', '#f47a0b', '#c41a0a'],
  },
}

/**
 * Maps a sensor value to a color based on the scale options for the given sensor type
 * @param value - The sensor value to map
 * @param sensorType - The type of sensor
 * @returns The color string for the value
 */
export function getSensorColor(value: number, sensorType: SensorType): string {
  const scale = scaleOptions[sensorType]
  if (!scale || !value || isNaN(value)) {
    return '#808080' // Default gray for invalid values
  }

  const { valueDomain, colorRange } = scale

  // Handle values below the minimum
  if (value <= valueDomain[0]) {
    return colorRange[0]
  }

  // Handle values above the maximum
  if (value >= valueDomain[valueDomain.length - 1]) {
    return colorRange[colorRange.length - 1]
  }

  // Find the appropriate color by interpolation
  for (let i = 0; i < valueDomain.length - 1; i++) {
    if (value >= valueDomain[i] && value <= valueDomain[i + 1]) {
      return colorRange[i]
    }
  }

  return colorRange[0] // Fallback
}

export const sensorTitles: Record<SensorType, string> = {
  PM10: 'PM10 μg/m³',
  PM25: 'PM2.5 μg/m³',
  Official_AQI_US: 'AQI US',
  Temperature: 'Temperature °C',
  Humidity: 'Humidity %',
  Pressure: 'Pressure hPa',
  Noise: 'Noise dBA',
}

export const panelIDs: Record<SensorType, number[]> = {
  PM10: [1, 2, 3],
  PM25: [2, 1, 3],
  Official_AQI_US: [2, 3],
  Temperature: [4, 3],
  Humidity: [6, 5],
  Pressure: [8, 7],
  Noise: [0, 12],
}
