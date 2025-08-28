<template>
  <Menu as="div" class="relative inline-block text-left">
    <div>
      <MenuButton
        class="group relative w-full min-w-[200px] bg-card/95 backdrop-blur-md border border-border rounded-xl p-3 shadow-xl transition-all duration-300 hover:bg-card hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-ring/20 touch-manipulation"
        :class="buttonClasses">
        <div class="flex items-center justify-between min-w-0 flex-1">
          <div class="flex items-center space-x-3 min-w-0 flex-1">
            <span v-if="icon"
              class="text-2xl transition-all duration-300 group-hover:scale-110 flex-shrink-0">{{ icon }}</span>
            <div class="flex flex-col items-start min-w-0 flex-1">
              <span class="text-sm font-semibold text-foreground truncate w-full block">{{ label }}</span>
              <span class="text-xs text-muted-foreground truncate w-full block">{{ selectedLabel }}</span>
            </div>
          </div>
          <ChevronDownIcon
            class="w-5 h-5 text-muted-foreground transition-all duration-200 group-hover:text-foreground flex-shrink-0 ml-2"
            :class="{ 'rotate-180': isOpen }" aria-hidden="true" />
        </div>

        <!-- Subtle glow effect -->
        <div
          class="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-sm">
        </div>
      </MenuButton>
    </div>

    <transition enter-active-class="transition ease-out duration-100" enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100" leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100" leave-to-class="transform opacity-0 scale-95">
      <MenuItems
        class="absolute left-0 z-50 w-full min-w-[200px] max-w-[min(280px,90vw)] origin-bottom-left bg-card/95 backdrop-blur-md border border-border rounded-xl shadow-2xl focus:outline-none"
        :class="props.openUpward ? 'bottom-full mb-2 origin-bottom-left' : 'top-full mt-2 origin-top-left'">
        <!-- Arrow pointing to button -->
        <div v-if="props.openUpward"
          class="absolute top-full left-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-card"
          :class="'border-t-card'">
        </div>
        <div class="divide-y divide-border">
          <MenuItem v-for="option in options" :key="option.value" v-slot="{ active }" as="template">
          <button @click="handleSelect(option)"
            class="group flex w-full items-center space-x-3 px-4 py-3 text-sm transition-all duration-200 first:rounded-t-xl last:rounded-b-xl"
            :class="[
              active
                ? 'bg-accent text-accent-foreground'
                : 'text-foreground hover:bg-accent/50',
              selectedValue === option.value && 'bg-primary/10 text-primary font-medium'
            ]">
            <span v-if="option.icon" class="text-lg flex-shrink-0">{{ option.icon }}</span>
            <div class="flex-1 text-left min-w-0">
              <div class="font-medium">{{ option.label }}</div>
              <div v-if="option.description" class="text-xs text-muted-foreground">{{ option.description }}</div>
            </div>
            <div v-if="selectedValue === option.value" class="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
          </button>
          </MenuItem>
        </div>
      </MenuItems>
    </transition>
  </Menu>
</template>

<script setup lang="ts">
  import { Menu, MenuButton, MenuItems, MenuItem } from '@headlessui/vue'
  import { ChevronDownIcon } from '@heroicons/vue/24/outline'
  import { computed, ref } from 'vue'
  import { useThemeStore } from '@/stores/theme'

  const themeStore = useThemeStore()

  export interface DropdownOption {
    value: string | number
    label: string
    description?: string
    icon?: string
  }

  interface Props {
    label: string
    options: DropdownOption[]
    modelValue: string | number
    icon?: string
    placeholder?: string
    openUpward?: boolean
  }

  interface Emits {
    (e: 'update:modelValue', value: string | number): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const isOpen = ref(false)

  // Computed properties
  const selectedValue = computed(() => props.modelValue)

  const selectedLabel = computed(() => {
    const selected = props.options.find(option => option.value === props.modelValue)
    return selected?.label || props.placeholder || 'Select option'
  })

  const buttonClasses = computed(() => {
    const baseClasses = 'text-left'

    // Add theme-specific hover effects
    const themeSpecificClasses = {
      light: 'hover:shadow-yellow-500/25',
      dark: 'hover:shadow-blue-500/25',
      system: 'hover:shadow-purple-500/25'
    }

    return `${baseClasses} ${themeSpecificClasses[themeStore.theme]}`
  })

  // Methods
  const handleSelect = (option: DropdownOption) => {
    emit('update:modelValue', option.value)
    isOpen.value = false
  }
</script>
