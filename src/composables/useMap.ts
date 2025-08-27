import { ref, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Map, View } from 'ol'
import TileLayer from 'ol/layer/Tile'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import OSM from 'ol/source/OSM'
import { fromLonLat } from 'ol/proj'
import { Feature } from 'ol'
import { Point } from 'ol/geom'
import { Style, Fill, Stroke, Circle } from 'ol/style'
import { Overlay } from 'ol'
import { Attribution } from 'ol/control'
import { useSensorsStore } from '@/stores/sensors'
import { useThemeStore } from '@/stores/theme'
import { getSensorColor } from '@/utils/config'
import type { SensorPoint } from '@/types/sensor'
import type { SensorType } from '@/types/sensor'

export function useMap() {
  const router = useRouter()
  const sensorsStore = useSensorsStore()
  const themeStore = useThemeStore()

  const mapContainer = ref<HTMLElement>()
  const map = ref<Map>()
  const vectorSource = ref<VectorSource>()
  const vectorLayer = ref<VectorLayer<VectorSource>>()
  const hoverTooltipOverlay = ref<Overlay>()
  const hoverTooltipElement = ref<HTMLElement>()

  // Map configuration
  const mapConfig = {
    center: [0, 20], // Centered on equator for better global view
    zoom: 2.5, // More zoomed out for viewport-filling view
    minZoom: 1.5,
    maxZoom: 16,
  }

  // Get theme-aware tile source with fallback
  const getTileSource = (theme: 'light' | 'dark') => {
    const sourceConfig = {
      crossOrigin: 'anonymous' as const
    }

    try {
      if (theme === 'dark') {
        // Use CartoDB Dark Matter tiles (free, no API key required)
        const darkSource = new OSM({
          ...sourceConfig,
          url: 'https://cartodb-basemaps-{a-d}.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png'
        })
        console.log('Selected dark theme tiles:', darkSource.getUrls()?.[0])

        // Add error handling for tile loading
        darkSource.on('tileloaderror', () => {
          console.warn('Dark tiles failed to load, falling back to default OSM')
          darkSource.setUrl('https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png')
        })

        return darkSource
      }
      // Use CartoDB Positron tiles for light theme (clean, modern style)
      const lightSource = new OSM({
        ...sourceConfig,
        url: 'https://cartodb-basemaps-{a-d}.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png'
      })
      console.log('Selected light theme tiles:', lightSource.getUrls()?.[0])

      // Add error handling for tile loading
      lightSource.on('tileloaderror', () => {
        console.warn('Light tiles failed to load, falling back to default OSM')
        lightSource.setUrl('https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png')
      })

      return lightSource
    } catch (error) {
      console.warn('Failed to load CartoDB tiles, falling back to OpenStreetMap:', error)
      // Fallback to default OpenStreetMap tiles
      return new OSM({
        crossOrigin: 'anonymous'
      })
    }
  }

  // Create sensor feature
  const createSensorFeature = (sensor: SensorPoint, sensorType: SensorType) => {
    const sensorValue = sensor.data[sensorType]
    if (sensorValue === undefined || sensorValue === null) return null

    const markerColor = getSensorColor(sensorValue, sensorType)

    const feature = new Feature({
      geometry: new Point(fromLonLat([sensor.longitude, sensor.latitude])),
      sensor: sensor,
      sensorType: sensorType
    })

    // Style for the marker
    const style = new Style({
      image: new Circle({
        radius: 8,
        fill: new Fill({ color: markerColor }),
        stroke: new Stroke({
          color: '#ffffff',
          width: 2
        })
      })
    })

    feature.setStyle(style)
    return feature
  }

  // Create hover tooltip element
  const createHoverTooltipElement = () => {
    const element = document.createElement('div')
    element.className = 'bg-card/95 backdrop-blur-md border border-border rounded-lg shadow-xl p-3 pointer-events-none max-w-xs z-50'
    element.innerHTML = `
      <div class="text-sm">
        <div class="font-semibold text-foreground mb-1" id="tooltip-title"></div>
        <div class="text-muted-foreground mb-1" id="tooltip-location"></div>
        <div class="text-primary font-medium" id="tooltip-value"></div>
      </div>
    `
    return element
  }

  // Show hover tooltip
  const showHoverTooltip = (sensor: SensorPoint, sensorType: SensorType, coordinate: number[]) => {
    if (!hoverTooltipElement.value || !hoverTooltipOverlay.value) return

    const sensorValue = sensor.data[sensorType]
    const titleElement = hoverTooltipElement.value.querySelector('#tooltip-title') as HTMLElement
    const locationElement = hoverTooltipElement.value.querySelector('#tooltip-location') as HTMLElement
    const valueElement = hoverTooltipElement.value.querySelector('#tooltip-value') as HTMLElement

    titleElement.textContent = `Sensor #${sensor.id}`
    locationElement.textContent = `${sensor.latitude.toFixed(4)}, ${sensor.longitude.toFixed(4)}`
    valueElement.textContent = `${sensorType}: ${sensorValue}`

    hoverTooltipOverlay.value.setPosition(coordinate)
  }

  // Hide hover tooltip
  const hideHoverTooltip = () => {
    if (hoverTooltipOverlay.value) {
      hoverTooltipOverlay.value.setPosition(undefined)
    }
  }

  // Initialize map
  const initializeMap = () => {
    if (!mapContainer.value) return

    // Create hover tooltip element
    hoverTooltipElement.value = createHoverTooltipElement()
    document.body.appendChild(hoverTooltipElement.value)

    // Create hover tooltip overlay
    hoverTooltipOverlay.value = new Overlay({
      element: hoverTooltipElement.value,
      offset: [0, -10],
      positioning: 'bottom-center'
    })

    // Create vector source and layer for sensors
    vectorSource.value = new VectorSource()
    vectorLayer.value = new VectorLayer({
      source: vectorSource.value
    })

    // Create tile layer
    const tileLayer = new TileLayer({
      source: getTileSource(themeStore.appliedTheme)
    })

    // Set attribution on the tile layer source
    tileLayer.getSource()?.setAttributions([
      'Map tiles by <a href="https://carto.com/" target="_blank" style="color: #007cba;">CartoDB</a>, Data by <a href="https://openstreetmap.org" target="_blank" style="color: #007cba;">OpenStreetMap</a> contributors'
    ])

    // Create attribution control with forced positioning
    const attributionControl = new Attribution({
      className: 'ol-attribution ol-control ol-uncollapsible',
      collapsible: false,
      collapsed: false,
      tipLabel: 'Map Attribution'
    })

    // Remove any collapse button and force positioning after map creation
    setTimeout(() => {
      const attributionElement = document.querySelector('.ol-attribution.ol-control.ol-uncollapsible') as HTMLElement
      if (attributionElement) {
        // Remove any collapse button
        const button = attributionElement.querySelector('button')
        if (button) {
          button.style.display = 'none'
        }

        // Force positioning
        attributionElement.style.position = 'absolute'
        attributionElement.style.bottom = '8px'
        attributionElement.style.left = '50%'
        attributionElement.style.transform = 'translateX(-50%)'
        attributionElement.style.zIndex = '1000'

        // Ensure it's not collapsed
        attributionElement.classList.remove('ol-collapsed')
      }
    }, 100)

    // Create map with custom controls
    map.value = new Map({
      target: mapContainer.value,
      layers: [tileLayer, vectorLayer.value],
      overlays: [hoverTooltipOverlay.value],
      controls: [attributionControl],
      view: new View({
        center: fromLonLat(mapConfig.center),
        zoom: mapConfig.zoom,
        minZoom: mapConfig.minZoom,
        maxZoom: mapConfig.maxZoom,
        constrainResolution: true
      })
    })

    // Add hover handler for sensors (pointermove)
    map.value.on('pointermove', (event) => {
      const pixel = map.value!.getEventPixel(event.originalEvent)
      const feature = map.value!.forEachFeatureAtPixel(pixel, (feature) => feature)

      if (feature) {
        const sensor = feature.get('sensor') as SensorPoint
        const sensorType = feature.get('sensorType') as SensorType
        showHoverTooltip(sensor, sensorType, event.coordinate)
      } else {
        hideHoverTooltip()
      }
    })

    // Add click handler for sensors (singleclick for navigation)
    map.value.on('singleclick', (event) => {
      const feature = map.value!.forEachFeatureAtPixel(event.pixel, (feature) => feature)
      if (feature) {
        const sensor = feature.get('sensor') as SensorPoint
        router.push(`/sensor/${sensor.id}`)
      }
    })

    // Handle map resize to maintain proper viewport filling
    const handleResize = () => {
      if (map.value) {
        map.value.updateSize()
        // Re-fit view after resize to maintain proper zoom
        setTimeout(() => fitToView(), 100)
      }
    }

    window.addEventListener('resize', handleResize)

    onUnmounted(() => {
      window.removeEventListener('resize', handleResize)
      if (hoverTooltipElement.value && hoverTooltipElement.value.parentNode) {
        hoverTooltipElement.value.parentNode.removeChild(hoverTooltipElement.value)
      }
    })
  }

  // Update sensor markers
  const updateSensorMarkers = (sensorType: SensorType) => {
    if (!vectorSource.value) return

    vectorSource.value.clear()

    sensorsStore.sensors.forEach((sensor) => {
      const feature = createSensorFeature(sensor, sensorType)
      if (feature) {
        vectorSource.value!.addFeature(feature)
      }
    })
  }

  // Update map theme
  const updateMapTheme = () => {
    if (!map.value) {
      console.warn('Map not initialized, cannot update theme')
      return
    }

    const layers = map.value.getLayers().getArray()
    const tileLayer = layers[0] as TileLayer<OSM>

    if (tileLayer) {
      const newSource = getTileSource(themeStore.appliedTheme)
      console.log('Updating map theme to:', themeStore.appliedTheme, 'with source URL:', newSource.getUrls()?.[0])
      tileLayer.setSource(newSource)
    } else {
      console.warn('Tile layer not found, cannot update theme')
    }
  }

  // Fit map to view - provide a zoomed-out world view that fills the viewport
  const fitToView = () => {
    if (!map.value) return

    const view = map.value.getView()

    // Animate to a nice world view that fills the viewport
    view.animate({
      center: fromLonLat([0, 20]), // Center on equator for good global coverage
      zoom: 2.2, // Good zoom level for world view that fills viewport
      duration: 1000 // Smooth animation over 1 second
    })
  }

  // Reset view to initial zoomed-out state
  const resetView = () => {
    fitToView()
  }

  // Watch for sensor data changes
  watch(() => sensorsStore.sensors, (newSensors) => {
    if (newSensors.length > 0) {
      updateSensorMarkers(sensorsStore.selectedSensorType)
    }
  }, { deep: true })

  // Watch for selected sensor type changes
  watch(() => sensorsStore.selectedSensorType, (newType) => {
    updateSensorMarkers(newType)
  })

  return {
    mapContainer,
    initializeMap,
    updateSensorMarkers,
    updateMapTheme,
    fitToView,
    resetView,
    hideHoverTooltip
  }
}
