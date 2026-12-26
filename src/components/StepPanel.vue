<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import type { Assembly, Step } from '../assemblies/types'
import ManualPage from './ManualPage.vue'
import StepItems from './StepItems.vue'

const props = defineProps<{ assembly: Assembly; step: Step }>()
const emit = defineEmits<{ highlight: [partNumber?: string] }>()

const panel = useTemplateRef('panel')

watch(
  () => props.step,
  () => panel.value?.scrollTo({ top: 0 }),
)
</script>

<template>
  <main
    ref="panel"
    class="overflow-auto bg-sheet px-4 pt-4.5 pb-6 [scrollbar-gutter:stable] *:max-w-[62ch] compact:pt-3 compact:pb-5 roomy:p-6"
  >
    <RouterLink :to="{ name: 'assemblies' }" class="mb-3 inline-block text-sm text-accent underline">
      All assemblies
    </RouterLink>
    <header class="grid">
      <div
        v-for="candidate in assembly.steps"
        :key="candidate.page"
        class="[grid-area:1/1]"
        :class="{ invisible: candidate !== step }"
      >
        <h2 class="mb-2 text-[25px] leading-[1.15] font-bold text-balance compact:mb-1.5 compact:text-[21px]">
          {{ candidate.title }}
        </h2>
        <p class="mb-3.5 compact:mb-2.5">{{ candidate.description }}</p>
      </div>
    </header>
    <p class="sr-only" aria-live="polite">{{ step.title }}</p>
    <ManualPage :url="assembly.manualUrl" :page="Math.floor(step.page)" />
    <StepItems
      :step="step"
      :manufacturer="assembly.manufacturer"
      @highlight="emit('highlight', $event)"
    />
  </main>
</template>
