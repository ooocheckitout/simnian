<script setup lang="ts">
import type { Step } from '../assemblies/types'

defineProps<{ steps: Step[]; stepNumber: number }>()
const emit = defineEmits<{ navigate: [stepNumber: number] }>()
</script>

<template>
  <nav aria-label="Steps" class="flex gap-2 bg-sheet px-4 py-2.5 compact:py-2">
    <button
      class="control enabled:hover:bg-tint"
      :disabled="stepNumber === 1"
      @click="emit('navigate', stepNumber - 1)"
    >
      Back
    </button>
    <select
      class="control min-w-0 flex-1 compact:px-1.5"
      aria-label="Go to step"
      :value="stepNumber"
      @change="emit('navigate', Number(($event.target as HTMLSelectElement).value))"
    >
      <option v-for="(step, index) in steps" :key="step.page" :value="index + 1">
        {{ index + 1 }}/{{ steps.length }} {{ step.title }}
      </option>
    </select>
    <button
      class="control border-accent bg-accent text-white enabled:hover:bg-accent-dark"
      :disabled="stepNumber === steps.length"
      @click="emit('navigate', stepNumber + 1)"
    >
      Next
    </button>
  </nav>
</template>
