<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { Assembly } from '../assemblies/types'
import AppIcon from '../components/AppIcon.vue'
import BoxChecklist from '../components/BoxChecklist.vue'
import BuildStage from '../components/BuildStage.vue'
import ManualPage from '../components/ManualPage.vue'
import StepPanel from '../components/StepPanel.vue'
import StepsDialog from '../components/StepsDialog.vue'
import { countEvent } from '../count'
import { forgetBuild, saveBuild, savedBuilds } from '../progress'

const props = defineProps<{ assembly: Assembly; stepNumber: number }>()

const router = useRouter()
const view = ref<'step' | 'manual' | 'complete'>('step')
const isBrowsing = ref(false)
const picked = ref<string>()
const seat = ref(0)
const counted = ref<string[]>([])

const step = computed(() => props.assembly.steps[props.stepNumber - 1]!)
const isFirst = computed(() => props.stepNumber === 1)
const isLast = computed(() => props.stepNumber === props.assembly.steps.length)
const isComplete = computed(() => view.value === 'complete')
const manualPage = computed(() =>
  isFirst.value ? props.assembly.box.page : Math.floor(step.value.page),
)
const seatGap = computed(() =>
  !isFirst.value && step.value.isFinished && step.value.dimension
    ? parseInt(step.value.items[seat.value]!.quantity)
    : undefined,
)

watch(
  () => [props.assembly.id, props.stepNumber] as const,
  ([assemblyId, stepNumber]) => {
    view.value = 'step'
    picked.value = undefined
    const isResumed = savedBuilds().some((build) => build.assemblyId === assemblyId)
    if (stepNumber > 1 && !isResumed) countEvent('start', assemblyId)
    saveBuild(assemblyId, stepNumber)
  },
  { immediate: true },
)

function goToStep(stepNumber: number) {
  isBrowsing.value = false
  view.value = 'step'
  if (stepNumber < 1 || stepNumber > props.assembly.steps.length) return
  router.replace({ params: { assemblyId: props.assembly.id, stepNumber } })
}

function goForward() {
  if (!isLast.value) return goToStep(props.stepNumber + 1)
  forgetBuild(props.assembly.id)
  countEvent('built', props.assembly.id)
  view.value = 'complete'
}

function goBack() {
  if (!isComplete.value) return goToStep(props.stepNumber - 1)
  saveBuild(props.assembly.id, props.stepNumber)
  view.value = 'step'
}

function handleKeydown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || isBrowsing.value || isComplete.value) return
  if (event.key === 'ArrowRight') goToStep(props.stepNumber + 1)
  if (event.key === 'ArrowLeft') goToStep(props.stepNumber - 1)
}

onMounted(() => {
  // Search text says "rig", the word people search for.
  const { manufacturer, name, steps } = props.assembly
  document.title = `${manufacturer} ${name} sim rig assembly guide | Simnian`
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      'content',
      `Build your ${manufacturer} ${name} sim racing rig in ${steps.length} steps. Watch every part move into place in 3D, with exact part labels, quantities and tools from the manual.`,
    )
  window.addEventListener('keydown', handleKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <main class="flex h-dvh flex-col overflow-clip text-[17px] leading-[1.4] wide:flex-row">
    <Teleport to="head">
      <link rel="canonical" :href="`https://simnian.com/${assembly.id}`" />
    </Teleport>
    <section
      aria-label="3D model"
      class="relative min-h-0 min-w-0 flex-[0_0_46%] overflow-hidden bg-stage wide:flex-1"
    >
      <BuildStage
        :key="assembly.id"
        :assembly="assembly"
        :step-number="stepNumber"
        :is-complete="isComplete"
        :has-controls="view === 'step'"
        :marked-part-number="isFirst ? undefined : picked"
        :seat-gap="seatGap"
      />
      <BoxChecklist v-if="isFirst && view === 'step'" v-model="counted" :assembly="assembly" />
      <ManualPage v-if="view === 'manual'" :assembly="assembly" :page="manualPage" />
      <div class="absolute top-3.5 left-3.5 flex items-center gap-3.5 wide:top-9 wide:left-9 low:top-3.5 low:left-3.5">
        <RouterLink
          :to="{ name: 'assemblies' }"
          aria-label="All assemblies"
          class="grid size-12 place-content-center rounded-2xl bg-white"
        >
          <AppIcon name="back" />
        </RouterLink>
        <div class="pointer-events-none">
          <p class="text-[22px] leading-[1.1] font-bold tracking-tight">{{ assembly.name }}</p>
          <p class="mt-0.5 text-base leading-tight text-mute">{{ assembly.manufacturer }}</p>
        </div>
      </div>
    </section>

    <section
      :aria-label="isComplete ? 'Finished' : `Step ${stepNumber} of ${assembly.steps.length}`"
      class="flex min-h-0 min-w-0 flex-1 flex-col wide:flex-[0_0_clamp(300px,33.4vw,480px)]"
    >
      <div v-if="isComplete" class="flex-1 overflow-y-auto px-4 pt-7 wide:px-11 wide:pt-[38%] low:px-5 low:pt-7">
        <h1 class="title text-[clamp(52px,5vw,72px)] leading-[0.95]">You built it</h1>
        <p class="mt-5 text-xl text-pretty text-text">Check that every bolt is tight. Then take a seat.</p>
      </div>
      <StepPanel
        v-else
        v-model:picked="picked"
        v-model:seat="seat"
        :assembly="assembly"
        :step-number="stepNumber"
        :is-manual-open="view === 'manual'"
        :manual-page="manualPage"
        @browse="isBrowsing = true"
        @toggle-manual="view = view === 'manual' ? 'step' : 'manual'"
      />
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
        <RouterLink v-if="isComplete" :to="{ name: 'assemblies' }" class="action min-w-0 flex-1 low:min-h-14">
          All assemblies
        </RouterLink>
        <button v-else type="button" class="action min-w-0 flex-1 low:min-h-14" @click="goForward">
          {{ isLast ? 'I built it' : isFirst ? 'All counted' : 'Next step' }}
        </button>
      </nav>
    </section>

    <StepsDialog
      v-if="isBrowsing"
      :assembly="assembly"
      :step-number="stepNumber"
      @open="goToStep"
      @close="isBrowsing = false"
    />
  </main>
</template>
