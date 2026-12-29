<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import { assemblies, findAssembly } from '../assemblies'
import type { SavedBuild } from '../progress'
import type { ShowcaseScene } from '../scene/ShowcaseScene'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ savedBuild?: SavedBuild }>()

const canvas = useTemplateRef('canvas')
const heldStep = props.savedBuild?.stepNumber
const shown = shallowRef(findAssembly(props.savedBuild?.assemblyId ?? '') ?? assemblies[0]!)
const progress = ref(0)
const isPlaying = ref(!matchMedia('(prefers-reduced-motion: reduce)').matches)
let scene: ShowcaseScene | undefined
let isGone = false

const steps = computed(() => shown.value.steps.length)

const insets = (width: number, height: number) =>
  width < height * 1.2
    ? { left: 0, right: 0, top: 170, bottom: 250 }
    : { left: width * 0.37, right: width * 0.03, top: 36, bottom: 84 }

onMounted(async () => {
  const { ShowcaseScene } = await import('../scene/ShowcaseScene')
  if (isGone || !canvas.value) return
  scene = new ShowcaseScene({
    canvas: canvas.value,
    assemblies,
    start: shown.value,
    heldStep,
    insets,
    onShow: (assembly) => (shown.value = assembly),
    onProgress: (next) => (progress.value = next),
  })
  if (!isPlaying.value) scene.pause()
})
onBeforeUnmount(() => {
  isGone = true
  scene?.dispose()
})

function togglePlaying() {
  isPlaying.value = !isPlaying.value
  if (isPlaying.value) scene?.play()
  else scene?.pause()
}
</script>

<template>
  <section
    :aria-label="heldStep ? 'Your build' : 'Assemblies, building themselves'"
    class="relative h-172.5 overflow-hidden bg-stage wide:h-[clamp(540px,42vw,680px)] low:h-90"
  >
    <canvas
      ref="canvas"
      role="img"
      :aria-label="`${shown.manufacturer} ${shown.name}`"
      class="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing"
    />
    <div class="page-gutter pointer-events-none absolute inset-0">
      <p class="absolute top-[clamp(18px,2.4vw,34px)] text-2xl font-bold tracking-tight">Simnian</p>
      <h1
        class="title absolute top-18 max-w-[calc(100%-32px)] text-4xl leading-none wide:top-[17%] wide:max-w-[36%] wide:text-[clamp(32px,3.7vw,54px)] low:top-14 low:text-[28px]"
      >
        {{ heldStep ? 'Keep building' : 'Your sim rig came in pieces. See where each one goes.' }}
      </h1>
    </div>
    <div
      class="page-gutter pointer-events-none absolute bottom-20.5 w-full *:pointer-events-auto wide:bottom-[clamp(104px,9vw,132px)] wide:w-fit low:bottom-20.5"
    >
      <p class="text-[28px] leading-[1.15] font-bold tracking-tight" :aria-live="heldStep ? 'off' : 'polite'">
        {{ shown.name }}
      </p>
      <p class="mt-1 text-lg text-mute">
        {{ shown.manufacturer }}, {{ heldStep ? `step ${heldStep} of ${steps}` : `${steps} steps` }}
      </p>
      <RouterLink
        :to="{ name: 'assembly', params: { assemblyId: shown.id, stepNumber: heldStep ?? null } }"
        class="action mt-4.5 px-11 low:mt-2.5 low:min-h-14"
      >
        {{ heldStep ? `Go to step ${heldStep}` : 'Start building' }}
      </RouterLink>
    </div>

    <div
      v-if="heldStep"
      role="img"
      :aria-label="`Step ${heldStep} of ${steps}`"
      class="page-gutter absolute inset-x-0 bottom-[clamp(30px,3vw,44px)] flex gap-0.75 wide:gap-1.5"
    >
      <span
        v-for="number in steps"
        :key="number"
        class="h-2 flex-1 rounded-full"
        :class="number < heldStep ? 'bg-ink' : number === heldStep ? 'bg-accent' : 'bg-line'"
      />
    </div>
    <div
      v-else
      class="page-gutter absolute inset-x-0 bottom-[clamp(12px,2vw,28px)] flex items-center gap-[clamp(12px,1.8vw,24px)]"
    >
      <button
        type="button"
        class="tool-button"
        :aria-label="isPlaying ? 'Pause the animation' : 'Play the animation'"
        @click="togglePlaying"
      >
        <AppIcon :name="isPlaying ? 'pause' : 'play'" />
      </button>
      <div role="group" aria-label="Show another assembly" class="flex min-w-0 flex-1 gap-2">
        <button
          v-for="assembly in assemblies"
          :key="assembly.id"
          type="button"
          class="flex h-12 min-w-0 flex-1 items-center"
          :aria-label="`Show the ${assembly.manufacturer} ${assembly.name}`"
          :aria-current="assembly === shown"
          @click="scene?.show(assembly)"
        >
          <span class="meter">
            <span
              class="block h-full bg-ink"
              :style="{ width: assembly === shown ? `${progress * 100}%` : 0 }"
            />
          </span>
        </button>
      </div>
    </div>
  </section>
</template>
