<template>
	<div class="fixed bottom-6 right-6 z-50">
		<div class="relative group">
			<!-- Tooltip -->
			<div v-if="showTooltip"
				class="absolute bottom-full right-0 mb-3 px-4 py-2 bg-popover border border-border rounded-lg shadow-lg text-popover-foreground text-sm whitespace-nowrap transition-all duration-200"
				:class="{ 'opacity-100 translate-y-0': showTooltip, 'opacity-0 translate-y-1': !showTooltip }">
				{{ tooltipText }}
				<!-- Arrow -->
				<div
					class="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-popover">
				</div>
			</div>

			<!-- Theme Toggle Button -->
			<button @click="toggleTheme" @mouseenter="showTooltip = true" @mouseleave="showTooltip = false"
				class="group relative flex items-center justify-center w-16 h-16 rounded-2xl shadow-xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-ring/20 active:scale-95"
				:class="buttonClasses">
				<!-- Icon with smooth transition -->
				<span class="text-2xl transition-all duration-300 group-hover:scale-110 group-active:scale-95">
					{{ currentIcon }}
				</span>

				<!-- Ripple effect -->
				<div
					class="absolute inset-0 rounded-2xl bg-current opacity-0 group-active:opacity-10 transition-opacity duration-200 animate-ping">
				</div>

				<!-- Subtle glow effect -->
				<div
					class="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 to-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-sm">
				</div>
			</button>

			<!-- Pulse indicator for system theme -->
			<div v-if="themeStore.theme === 'system'"
				class="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full animate-pulse">
				<div class="absolute inset-0 bg-primary rounded-full animate-ping"></div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
	import { ref, computed, onMounted } from 'vue'
	import { useThemeStore } from '@/stores/theme'

	const themeStore = useThemeStore()
	const showTooltip = ref(false)

	// Computed properties
	const currentIcon = computed(() => themeStore.getThemeIcon(themeStore.theme))

	const tooltipText = computed(() => themeStore.getThemeTooltip(themeStore.theme))

	const buttonClasses = computed(() => {
		const baseClasses = 'bg-card/95 backdrop-blur-md border border-border hover:bg-card hover:shadow-2xl dark:bg-card/95 dark:border-border dark:hover:bg-card'

		const themeSpecificClasses = {
			light: 'hover:shadow-yellow-500/25',
			dark: 'hover:shadow-blue-500/25',
			system: 'hover:shadow-purple-500/25'
		}

		return `${baseClasses} ${themeSpecificClasses[themeStore.theme]}`
	})

	// Methods
	const toggleTheme = () => {
		themeStore.cycleTheme()
		// Hide tooltip after toggle
		setTimeout(() => {
			showTooltip.value = false
		}, 200)
	}

	// Initialize theme on mount
	onMounted(() => {
		themeStore.initializeTheme()
	})
</script>
