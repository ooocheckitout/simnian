<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { Assembly } from '../assemblies/types'
import AssemblyViewer from '../components/AssemblyViewer.vue'
import StepNavigation from '../components/StepNavigation.vue'
import StepPanel from '../components/StepPanel.vue'

const props = defineProps<{ assembly: Assembly; stepNumber: number }>()

const router = useRouter()
const highlightedPartNumber = ref<string>()

const step = computed(() => props.assembly.steps[props.stepNumber - 1]!)

watch(step, () => (highlightedPartNumber.value = undefined))

function goToStep(stepNumber: number) {
  if (stepNumber < 1 || stepNumber > props.assembly.steps.length) return
  router.replace({ params: { assemblyId: props.assembly.id, stepNumber } })
}

function handleKeydown(event: KeyboardEvent) {
  const isTyping =
    event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement
  if (isTyping || event.altKey) return
  if (event.key === 'ArrowRight') goToStep(props.stepNumber + 1)
  if (event.key === 'ArrowLeft') goToStep(props.stepNumber - 1)
}

onMounted(() => {
  document.title = `${props.assembly.name} assembly, step by step`
  window.addEventListener('keydown', handleKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div
    class="grid h-svh grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1.35fr)_minmax(0,1fr)_auto] overflow-clip split:grid-cols-[minmax(0,1fr)_clamp(290px,38vw,430px)] split:grid-rows-[minmax(0,1fr)_auto]"
  >
    <h1 class="sr-only">{{ assembly.name }} assembly</h1>
    <AssemblyViewer
      :key="assembly.id"
      :assembly="assembly"
      :step="step"
      :highlighted-part-number="highlightedPartNumber"
      class="split:row-span-2"
    />
    <StepPanel
      :assembly="assembly"
      :step="step"
      class="border-t border-line split:border-t-0 split:border-l"
      @highlight="highlightedPartNumber = $event"
    />
    <StepNavigation
      :steps="assembly.steps"
      :step-number="stepNumber"
      class="border-t border-line split:border-l"
      @navigate="goToStep"
    />
  </div>
</template>
