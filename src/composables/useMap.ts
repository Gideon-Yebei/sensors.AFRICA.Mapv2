import { ref, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Map, View } from 'ol'
import TileLayer from 'ol/layer/Tile'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import OSM from 'ol/source/OSM'
import XYZ from 'ol/source/XYZ'
import { fromLonLat } from 'ol/proj'
import { Feature } from 'ol'
import { Point } from 'ol/geom'
import { Style, Fill, Stroke, Circle } from 'ol/style'
import { Overlay } from 'ol'
import { Attribution } from 'ol/control'
import { useSensorsStore } from '@/stores/sensors'
import { useThemeStore } from '@/stores/theme'
import { getSensorColor } from '@/utils/config'
import { MapStyleUtils } from '@/utils/mapStyleUtils'
import type { SensorPoint } from '@/types/sensor'
import type { SensorType } from '@/types/sensor'

// Map style types - only keep satellite, streets, and terrain
export type MapStyle = 'satellite' | 'streets' | 'terrain'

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

  // Current map style state - load from localStorage or use default
  const currentMapStyle = ref<MapStyle>(MapStyleUtils.loadMapStyle())

  // Map configuration
  const mapConfig = {
    center: [0, 20], // Centered on equator for better global view
    zoom: 2.5, // More zoomed out for viewport-filling view
    minZoom: 1.5,
    maxZoom: 16,
  }

  // MAP STYLE CONFIGURATION
  // ===========================================
  // This function provides different map styles for the base layer.
  // Each style includes its own tile source and attribution.
  // ===========================================
  const getTileSource = (style: MapStyle) => {
    const sourceConfig = {
      crossOrigin: 'anonymous' as const,
      attributionsCollapsible: false
    }

    try {
      switch (style) {
        case 'satellite':
          // Esri World Imagery - High-quality satellite imagery
          const satelliteSource = new XYZ({
            ...sourceConfig,
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            attributions: [
              'Tiles &copy; <a href="https://www.arcgis.com/" target="_blank">Esri</a> &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            ]
          })

          satelliteSource.on('tileloaderror', () => {
            console.warn('Satellite tiles failed to load, falling back to OpenStreetMap')
            satelliteSource.setUrl('https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png')
          })

          console.log('Using Esri World Imagery (Satellite)')
          return satelliteSource

        case 'streets':
          // OpenStreetMap - Classic street map style
          const streetsSource = new OSM({
            ...sourceConfig,
            attributions: [
              '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors'
            ]
          })

          console.log('Using OpenStreetMap (Streets)')
          return streetsSource

        case 'terrain':
          // Esri World Terrain - Terrain and topographic map
          const terrainSource = new XYZ({
            ...sourceConfig,
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Terrain_Base/MapServer/tile/{z}/{y}/{x}',
            attributions: [
              'Tiles &copy; <a href="https://www.arcgis.com/" target="_blank">Esri</a> &mdash; Source: Esri, USGS, NOAA'
            ]
          })

          terrainSource.on('tileloaderror', () => {
            console.warn('Terrain tiles failed to load, falling back to OpenStreetMap')
            terrainSource.setUrl('https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png')
          })

          console.log('Using Esri World Terrain')
          return terrainSource

        default:
          // Default to satellite
          console.warn(`Unknown map style: ${style}, defaulting to satellite`)
          return getTileSource('satellite')
      }
    } catch (error) {
      console.warn(`Failed to load ${style} tiles, falling back to OpenStreetMap:`, error)
      return new OSM({
        crossOrigin: 'anonymous'
      })
    }
  }

  // Switch map style while preserving map state
  const switchMapStyle = (newStyle: MapStyle) => {
    if (!map.value) {
      console.warn('Map not initialized, cannot switch style')
      return
    }

    // Save current map state
    const view = map.value.getView()
    const currentCenter = view.getCenter()
    const currentZoom = view.getZoom()

    // Update the style
    currentMapStyle.value = newStyle

    // Save to localStorage
    MapStyleUtils.saveMapStyle(newStyle)

    // Get the tile layer and update its source
    const layers = map.value.getLayers().getArray()
    const tileLayer = layers[0] as TileLayer<XYZ>

    if (tileLayer) {
      const newSource = getTileSource(newStyle)
      console.log(`Switching to ${newStyle} style, source URL:`, newSource.getUrls()?.[0])
      tileLayer.setSource(newSource)

      // Restore map state after a short delay to ensure tiles load
      setTimeout(() => {
        if (currentCenter && currentZoom) {
          view.setCenter(currentCenter)
          view.setZoom(currentZoom)
        }
      }, 100)
    } else {
      console.warn('Tile layer not found, cannot switch style')
    }
  }

  // Get available map styles with their display information
  const getMapStyles = () => {
    return MapStyleUtils.getAvailableStyles()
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

    // Create tile layer with current map style
    const tileLayer = new TileLayer({
      source: getTileSource(currentMapStyle.value)
    })

    // Note: Attribution is already included in the tile source configuration above
    // No need to set additional attributions here as they're handled by the source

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

  // Update map theme - sync map style with app theme
  const updateMapTheme = () => {
    if (!map.value) {
      console.warn('Map not initialized, cannot update theme')
      return
    }

    // Get theme-compatible map style
    const compatibleStyle = MapStyleUtils.getThemeCompatibleStyle(themeStore.appliedTheme, currentMapStyle.value)

    // If current style is not compatible with theme, switch to compatible style
    if (compatibleStyle !== currentMapStyle.value) {
      console.log(`Switching map style from ${currentMapStyle.value} to ${compatibleStyle} for ${themeStore.appliedTheme} theme`)
      switchMapStyle(compatibleStyle)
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

  // Watch for theme changes and update map style accordingly
  watch(() => themeStore.appliedTheme, () => {
    updateMapTheme()
  }, { immediate: false })

  return {
    mapContainer,
    initializeMap,
    updateSensorMarkers,
    updateMapTheme,
    fitToView,
    resetView,
    hideHoverTooltip,
    switchMapStyle,
    getMapStyles,
    currentMapStyle
  }
}
