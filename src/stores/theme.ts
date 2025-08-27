import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'

export type Theme = 'light' | 'dark' | 'system'

export const useThemeStore = defineStore('theme', () => {
	const theme = ref<Theme>('system')
	const systemTheme = ref<'light' | 'dark'>('light')

	// Get the actual theme to apply (resolves 'system' to light/dark)
	const appliedTheme = computed(() => {
		if (theme.value === 'system') {
			return systemTheme.value
		}
		return theme.value
	})

	// Check if system prefers dark mode
	const checkSystemTheme = () => {
		if (typeof window !== 'undefined') {
			systemTheme.value = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
		}
	}

	// Apply theme to document
	const applyTheme = (newTheme: 'light' | 'dark') => {
		if (typeof document !== 'undefined') {
			const root = document.documentElement
			if (newTheme === 'dark') {
				root.classList.add('dark')
			} else {
				root.classList.remove('dark')
			}
		}
	}

	// Set theme
	const setTheme = (newTheme: Theme) => {
		theme.value = newTheme
		if (newTheme === 'system') {
			checkSystemTheme()
			applyTheme(systemTheme.value)
		} else {
			applyTheme(newTheme)
		}
	}

	// Cycle through themes
	const cycleTheme = () => {
		const themes: Theme[] = ['light', 'dark', 'system']
		const currentIndex = themes.indexOf(theme.value)
		const nextIndex = (currentIndex + 1) % themes.length
		setTheme(themes[nextIndex])
	}

	// Get theme icon
	const getThemeIcon = (currentTheme: Theme) => {
		switch (currentTheme) {
			case 'light':
				return '☀️'
			case 'dark':
				return '🌙'
			case 'system':
				return '💻'
		}
	}

	// Get theme tooltip
	const getThemeTooltip = (currentTheme: Theme) => {
		switch (currentTheme) {
			case 'light':
				return 'Switch to dark mode'
			case 'dark':
				return 'Switch to system mode'
			case 'system':
				return 'Switch to light mode'
		}
	}

	// Initialize theme
	const initializeTheme = () => {
		checkSystemTheme()
		applyTheme(appliedTheme.value)

		// Listen for system theme changes
		if (typeof window !== 'undefined') {
			window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
				systemTheme.value = e.matches ? 'dark' : 'light'
				if (theme.value === 'system') {
					applyTheme(systemTheme.value)
				}
			})
		}
	}

	// Watch for theme changes
	watch(appliedTheme, (newTheme) => {
		console.log('Applied theme changed to:', newTheme)
		applyTheme(newTheme)
	})

	return {
		theme,
		appliedTheme,
		setTheme,
		cycleTheme,
		getThemeIcon,
		getThemeTooltip,
		initializeTheme
	}
})
