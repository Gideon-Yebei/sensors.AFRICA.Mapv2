import type { MapStyle } from '@/composables/useMap'
import type { Theme } from '@/stores/theme'

/**
 * Map Style Utilities
 * Handles map style persistence, theme integration, and style management
 */

export class MapStyleUtils {
  private static readonly STORAGE_KEY = 'sensors-africa-map-style'
  private static readonly THEME_STORAGE_KEY = 'sensors-africa-theme'

  /**
   * Available map styles with their metadata
   * Simplified to only two styles: satellite and street (theme-adaptive)
   */
  static readonly MAP_STYLES = [
    {
      value: 'satellite' as MapStyle,
      label: 'Satellite',
      icon: '🛰️',
      description: 'High-resolution satellite imagery',
      themeCompatible: ['light', 'dark'] as Theme[]
    },
    {
      value: 'street' as MapStyle,
      label: 'Street',
      icon: '🗺️',
      description: 'Street map that adapts to theme',
      themeCompatible: ['light', 'dark'] as Theme[]
    }
  ] as const

  /**
   * Get the default map style
   */
  static getDefaultStyle(): MapStyle {
    return 'street'
  }

  /**
   * Save map style to localStorage
   */
  static saveMapStyle(style: MapStyle): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, style)
    } catch (error) {
      console.warn('Failed to save map style to localStorage:', error)
    }
  }

  /**
   * Load map style from localStorage
   */
  static loadMapStyle(): MapStyle {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY)
      if (saved && this.isValidMapStyle(saved)) {
        return saved as MapStyle
      }
    } catch (error) {
      console.warn('Failed to load map style from localStorage:', error)
    }
    return this.getDefaultStyle()
  }

  /**
   * Save theme to localStorage
   */
  static saveTheme(theme: Theme): void {
    try {
      localStorage.setItem(this.THEME_STORAGE_KEY, theme)
    } catch (error) {
      console.warn('Failed to save theme to localStorage:', error)
    }
  }

  /**
   * Load theme from localStorage
   */
  static loadTheme(): Theme | null {
    try {
      const saved = localStorage.getItem(this.THEME_STORAGE_KEY)
      if (saved && this.isValidTheme(saved)) {
        return saved as Theme
      }
    } catch (error) {
      console.warn('Failed to load theme from localStorage:', error)
    }
    return null
  }

  /**
   * Get theme-compatible map style
   * With simplified system, both styles are compatible with both themes
   * Street style automatically adapts to theme in the map implementation
   */
  static getThemeCompatibleStyle(currentTheme: Theme, currentStyle: MapStyle): MapStyle {
    // Both styles are compatible with both themes
    // The street style will automatically adapt to the theme in the map implementation
    return currentStyle
  }

  /**
   * Get map style info by value
   */
  static getStyleInfo(style: MapStyle) {
    return this.MAP_STYLES.find(s => s.value === style)
  }

  /**
   * Get all available map styles
   */
  static getAvailableStyles() {
    return this.MAP_STYLES
  }

  /**
   * Get styles compatible with a specific theme
   * With simplified system, both styles work with both themes
   */
  static getStylesForTheme(_theme: Theme) {
    return this.MAP_STYLES
  }

  /**
   * Check if a style is valid
   */
  private static isValidMapStyle(style: string): boolean {
    return this.MAP_STYLES.some(s => s.value === style)
  }

  /**
   * Check if a theme is valid
   */
  private static isValidTheme(theme: string): boolean {
    return ['light', 'dark', 'system'].includes(theme)
  }

  /**
   * Clear all stored preferences
   */
  static clearPreferences(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY)
      localStorage.removeItem(this.THEME_STORAGE_KEY)
    } catch (error) {
      console.warn('Failed to clear preferences:', error)
    }
  }
}
