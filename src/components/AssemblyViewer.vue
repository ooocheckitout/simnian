<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { PHASE_DETAILS } from '../assemblies/phases'
import type { Assembly, Step } from '../assemblies/types'
import { AssemblyScene, type SceneState } from '../scene/AssemblyScene'
import PlaybackBar from './PlaybackBar.vue'

const props = defineProps<{
  assembly: Assembly
  step: Step
  highlightedPartNumber?: string
}>()

const stage = useTemplateRef('stage')
const canvas = useTemplateRef('canvas')
const state = shallowRef<SceneState>()
let scene: AssemblyScene | undefined

const phaseLabel = computed(() => {
  const phase = state.value?.phase
  if (phase === undefined) return 'Step built'
  return props.step.phaseLabels?.[phase] ?? PHASE_DETAILS[phase].label
})

const stageSize = (element: HTMLElement) => ({
  width: Math.max(80, element.clientWidth),
  height: Math.max(80, element.clientHeight),
})

const resizeObserver = new ResizeObserver(() => {
  if (stage.value) scene?.resize(stageSize(stage.value))
})

onMounted(async () => {
  const parts = await props.assembly.loadModel()
  if (!stage.value || !canvas.value) return
  scene = new AssemblyScene(
    canvas.value,
    props.assembly,
    parts,
    props.step,
    stageSize(stage.value),
    (next) => (state.value = next),
  )
  resizeObserver.observe(stage.value)
})

onBeforeUnmount(() => {
  resizeObserver.disconnect()
  scene?.dispose()
})

watch(
  () => props.step,
  (step) => scene?.setStep(step),
)
watch(
  () => props.highlightedPartNumber,
  (partNumber) => scene?.setHighlight(partNumber),
)
</script>

<template>
  <section aria-label="3D assembly model" class="flex min-w-0 flex-col overflow-hidden">
    <div ref="stage" class="relative min-h-0 flex-1 overflow-hidden">
      <canvas ref="canvas" class="absolute inset-0 size-full" />
      <p v-if="!state" class="absolute inset-0 grid place-content-center text-mute">
        Loading the 3D model
      </p>
      <div v-else class="pointer-events-none absolute inset-0">
        <svg class="absolute inset-0 size-full" aria-hidden="true">
          <g v-for="callout in state.callouts" :key="callout.partNumber">
            <line
              :x1="callout.anchorX"
              :y1="callout.anchorY"
              :x2="callout.labelX"
              :y2="callout.labelY"
              class="stroke-ink stroke-[1.2]"
            />
            <circle
              :cx="callout.anchorX"
              :cy="callout.anchorY"
              r="3.5"
              class="fill-accent stroke-white"
            />
          </g>
        </svg>
        <div
          v-if="state.closeUp"
          class="absolute border-[1.5px] border-ink text-[13px]"
          :style="{
            left: `${state.closeUp.left}px`,
            top: `${state.closeUp.top}px`,
            width: `${state.closeUp.size}px`,
            height: `${state.closeUp.size}px`,
          }"
        >
          <span class="bg-sheet px-1.75 py-0.75 whitespace-nowrap">Close-up</span>
        </div>
        <div
          v-for="callout in state.callouts"
          :key="callout.partNumber"
          class="absolute top-0 left-0 rounded-full border-[1.5px] border-ink bg-sheet px-1.75 py-1 text-[13px] leading-none whitespace-nowrap compact:px-1.5 compact:py-0.75 compact:text-xs compact:leading-none"
          :class="{ 'opacity-35': state.isOrbiting }"
          :style="{
            transform: `translate(${callout.labelX}px, ${callout.labelY}px) translate(-50%, -50%)`,
          }"
        >
          {{ callout.partNumber }}
        </div>
        <div
          v-if="state.dimension && step.dimension"
          class="absolute top-0 left-0 bg-ink px-2 py-1.25 text-[13px] leading-none whitespace-nowrap text-white compact:px-1.5 compact:py-1 compact:text-xs compact:leading-none"
          :style="{
            transform: `translate(${state.dimension.x}px, ${state.dimension.y}px) translate(-50%, -50%)`,
          }"
        >
          {{ step.dimension.label }}
        </div>
      </div>
    </div>
    <PlaybackBar
      :class="{ invisible: step.isFinished }"
      :label="phaseLabel"
      :is-active="state?.phase !== undefined"
      :progress="state?.progress ?? 0"
      @seek="scene?.seek($event)"
      @replay="scene?.replay()"
    />
  </section>
</template>
