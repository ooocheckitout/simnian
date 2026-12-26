<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { PHASE_DETAILS } from '../assemblies/phases'
import type { Assembly } from '../assemblies/types'
import type { AssemblyModel } from '../scene/AssemblyModel'
import type { BuildScene, BuildState } from '../scene/BuildScene'
import AppIcon from './AppIcon.vue'

const props = defineProps<{
  assembly: Assembly
  stepNumber: number
  isComplete: boolean
  hasControls: boolean
  markedPartNumber?: string
  seatGap?: number
}>()

const canvas = useTemplateRef('canvas')
const closeUpCanvas = useTemplateRef('closeUpCanvas')
const model = shallowRef<AssemblyModel>()
const state = shallowRef<BuildState>({ progress: 0, hasCloseUp: false })
const hasFailed = ref(false)
let scene: BuildScene | undefined
let isGone = false

const step = computed(() => props.assembly.steps[props.stepNumber - 1]!)
const segments = computed(() =>
  step.value.isFinished
    ? []
    : (model.value?.timeline(props.stepNumber).segments ?? []).map((segment) => ({
        ...segment,
        label: step.value.phaseLabels?.[segment.phase] ?? PHASE_DETAILS[segment.phase].label,
      })),
)
const phaseLabel = computed(
  () => segments.value.find(({ to }) => state.value.progress < to)?.label ?? 'Step built',
)
const dimensionLabel = computed(() =>
  props.seatGap ? `${props.seatGap} mm` : step.value.dimension?.label.replace(/\s*MM/i, ' mm'),
)

const segmentFill = ({ from, to }: { from: number; to: number }) =>
  `${Math.max(0, Math.min(1, (state.value.progress - from) / (to - from))) * 100}%`

const insets = (_width: number, height: number) =>
  height < 560
    ? { left: 0, right: 0, top: 62, bottom: 84 }
    : { left: 0, right: 0, top: 120, bottom: 130 }

onMounted(async () => {
  try {
    const [{ AssemblyModel }, { BuildScene }] = await Promise.all([
      import('../scene/AssemblyModel'),
      import('../scene/BuildScene'),
    ])
    const loaded = await AssemblyModel.load(props.assembly)
    if (isGone || !canvas.value || !closeUpCanvas.value) return loaded.dispose()
    model.value = loaded
    scene = new BuildScene({
      canvas: canvas.value,
      closeUpCanvas: closeUpCanvas.value,
      model: loaded,
      stepNumber: props.stepNumber,
      insets,
      onUpdate: (next) => (state.value = next),
    })
    scene.setSeatGap(props.seatGap)
    if (props.isComplete) scene.complete()
  } catch (error) {
    hasFailed.value = true
    throw error
  }
})
onBeforeUnmount(() => {
  isGone = true
  scene?.dispose()
})

watch(
  () => [props.stepNumber, props.isComplete] as const,
  ([stepNumber, isComplete]) => (isComplete ? scene?.complete() : scene?.goToStep(stepNumber)),
)
watch(
  () => props.markedPartNumber,
  (partNumber) => scene?.mark(partNumber),
)
watch(
  () => props.seatGap,
  (seatGap) => scene?.setSeatGap(seatGap),
)
</script>

<template>
  <canvas
    ref="canvas"
    role="img"
    :aria-label="
      isComplete ? `The finished ${assembly.name}` : `${assembly.name} at step ${stepNumber}: ${step.title}`
    "
    class="absolute inset-0 size-full cursor-grab touch-none active:cursor-grabbing"
  />
  <p v-if="!model" class="absolute inset-0 grid place-content-center text-mute" role="status">
    {{ hasFailed ? 'The 3D model did not load. Reload the page.' : 'Loading the 3D model' }}
  </p>
  <canvas
    ref="closeUpCanvas"
    role="img"
    aria-label="Close-up of the current move"
    :aria-hidden="!state.hasCloseUp"
    class="pointer-events-none absolute top-3.5 right-3.5 size-28 rounded-full bg-white wide:top-9 wide:right-9 wide:size-[clamp(180px,17vw,250px)] low:top-3.5 low:right-3.5 low:size-28"
    :class="{ 'opacity-0': !state.hasCloseUp }"
  />
  <span
    v-if="state.dimension"
    class="pointer-events-none absolute top-0 left-0 rounded-full bg-ink px-3.5 py-1.5 text-sm leading-tight font-bold whitespace-nowrap text-white wide:text-lg"
    :style="{
      transform: `translate(${state.dimension.x}px, ${state.dimension.y}px) translate(-50%, -50%)`,
    }"
  >
    {{ dimensionLabel }}
  </span>

  <div
    v-if="hasControls && segments.length"
    class="absolute inset-x-3.5 bottom-3.5 flex items-end gap-2.5 wide:inset-x-9 wide:bottom-9 wide:gap-6 low:inset-x-3.5 low:bottom-3.5 low:gap-2.5"
  >
    <button type="button" class="tool-button" aria-label="Replay this step" @click="scene?.replay()">
      <AppIcon name="replay" />
    </button>
    <div class="min-w-0 flex-1">
      <p class="truncate leading-tight font-bold wide:text-xl low:text-base" aria-live="polite">
        {{ phaseLabel }}
      </p>
      <div role="group" aria-label="Moves in this step" class="flex gap-1.5">
        <button
          v-for="segment in segments"
          :key="segment.phase"
          type="button"
          class="flex h-8 min-w-0 items-center"
          :style="{ flex: `${segment.to - segment.from} 1 0` }"
          :aria-label="`Play: ${segment.label}`"
          @click="scene?.playPhase(segment.phase)"
        >
          <span class="meter">
            <span class="block h-full bg-ink" :style="{ width: segmentFill(segment) }" />
          </span>
        </button>
      </div>
    </div>
    <div class="flex flex-none gap-1.5">
      <button type="button" class="tool-button w-11 wide:w-14" aria-label="Zoom out" @click="scene?.zoom(1 / 1.35)">
        <AppIcon name="minus" />
      </button>
      <button type="button" class="tool-button w-11 wide:w-14" aria-label="Zoom in" @click="scene?.zoom(1.35)">
        <AppIcon name="plus" />
      </button>
    </div>
  </div>
</template>
