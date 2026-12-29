<script lang="ts">
import type { Guide, Step } from '../engine/guide'

/** What the parts of a guide page share. They change it directly. */
export interface GuideState {
  readonly guide: Guide
  readonly stepNumber: number
  readonly step: Step
  /** The page of the Manual that belongs to this Step. */
  readonly manualPage: number
  view: 'step' | 'manual' | 'complete'
  isBrowsing: boolean
  /** Part Number or label of the picked item. */
  picked?: string
  /** Position of the chosen seat, on a Step that sets the seat gap. */
  seat: number
  /** Part Numbers the user has counted in the Box. */
  counted: string[]
}
</script>

<script setup lang="ts">
import { computed, markRaw, onBeforeUnmount, onMounted, reactive, toRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { countEvent } from '../count'
import { usePageHead } from '../pageHead'
import { forgetBuild, saveBuild, savedBuilds } from '../progress'
import AppIcon from './AppIcon.vue'
import StepsDialog from './StepsDialog.vue'

const props = defineProps<{ guide: Guide; stepNumber: number }>()

usePageHead({
  title: props.guide.title,
  description: props.guide.description,
  path: `/${props.guide.id}`,
  picture: props.guide.pictures.cover,
})

const router = useRouter()
const step = computed(() => props.guide.steps[props.stepNumber - 1]!)
const isFirst = computed(() => props.stepNumber === 1)
const isLast = computed(() => props.stepNumber === props.guide.stepCount)

const state: GuideState = reactive({
  guide: markRaw(props.guide),
  stepNumber: toRef(props, 'stepNumber'),
  step,
  manualPage: computed(() => (isFirst.value ? props.guide.box.page : Math.floor(step.value.page))),
  view: 'step',
  isBrowsing: false,
  picked: undefined,
  seat: 0,
  counted: [],
})
const isComplete = computed(() => state.view === 'complete')

watch(
  () => props.stepNumber,
  () => {
    state.view = 'step'
    state.picked = undefined
    keepProgress()
  },
)

function keepProgress() {
  const { guide, stepNumber } = props
  const isResumed = savedBuilds().some((build) => build.assemblyId === guide.id)
  if (stepNumber > 1 && !isResumed) countEvent('start', guide.id)
  saveBuild(guide.id, stepNumber)
}

function goToStep(stepNumber: number) {
  state.isBrowsing = false
  state.view = 'step'
  if (stepNumber < 1 || stepNumber > props.guide.stepCount) return
  router.replace({ params: { stepNumber } })
}

function goForward() {
  if (!isLast.value) return goToStep(props.stepNumber + 1)
  forgetBuild(props.guide.id)
  countEvent('built', props.guide.id)
  state.view = 'complete'
}

function goBack() {
  if (!isComplete.value) return goToStep(props.stepNumber - 1)
  saveBuild(props.guide.id, props.stepNumber)
  state.view = 'step'
}

function handleKeydown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || state.isBrowsing || isComplete.value) return
  if (event.key === 'ArrowRight') goToStep(props.stepNumber + 1)
  if (event.key === 'ArrowLeft') goToStep(props.stepNumber - 1)
}

onMounted(() => {
  keepProgress()
  window.addEventListener('keydown', handleKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <main class="flex h-dvh flex-col overflow-clip text-[17px] leading-[1.4] wide:flex-row">
    <section
      aria-label="3D model"
      class="relative min-h-0 min-w-0 flex-[0_0_46%] overflow-hidden bg-stage wide:flex-1"
    >
      <slot name="stage" :state="state" />
      <div class="absolute top-3.5 left-3.5 flex items-center gap-3.5 wide:top-9 wide:left-9 low:top-3.5 low:left-3.5">
        <RouterLink
          :to="{ name: 'home' }"
          aria-label="All assemblies"
          class="grid size-12 place-content-center rounded-2xl bg-white"
        >
          <AppIcon name="back" />
        </RouterLink>
        <div class="pointer-events-none">
          <p class="text-[22px] leading-[1.1] font-bold tracking-tight">{{ guide.name }}</p>
          <p class="mt-0.5 text-base leading-tight text-mute">{{ guide.manufacturer }}</p>
        </div>
      </div>
    </section>

    <section
      :aria-label="isComplete ? 'Finished' : `Step ${stepNumber} of ${guide.stepCount}`"
      class="flex min-h-0 min-w-0 flex-1 flex-col wide:flex-[0_0_clamp(300px,33.4vw,480px)]"
    >
      <div v-if="isComplete" class="flex-1 overflow-y-auto px-4 pt-7 wide:px-11 wide:pt-[38%] low:px-5 low:pt-7">
        <h1 class="title text-[clamp(52px,5vw,72px)] leading-[0.95]">You built it</h1>
        <p class="mt-5 text-xl text-pretty text-text">Check that every bolt is tight. Then take a seat.</p>
      </div>
      <slot v-else name="panel" :state="state" />
      <nav aria-label="Steps" class="flex gap-2.5 px-4 pt-2.5 pb-3.5 wide:px-11 wide:pt-3 wide:pb-9 low:px-5 low:pt-2 low:pb-3">
        <button
          v-if="!isFirst || isComplete"
          type="button"
          class="grid size-17 flex-none place-content-center rounded-full bg-tile low:size-14"
          :aria-label="isComplete ? `Back to step ${stepNumber}` : 'Previous step'"
          @click="goBack"
        >
          <AppIcon name="back" />
        </button>
        <RouterLink v-if="isComplete" :to="{ name: 'home' }" class="action min-w-0 flex-1 low:min-h-14">
          All assemblies
        </RouterLink>
        <button v-else type="button" class="action min-w-0 flex-1 low:min-h-14" @click="goForward">
          {{ isLast ? 'I built it' : isFirst ? 'All counted' : 'Next step' }}
        </button>
      </nav>
    </section>

    <StepsDialog
      v-if="state.isBrowsing"
      :state="state"
      @open="goToStep"
      @close="state.isBrowsing = false"
    />
  </main>
</template>
