<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import cover from '../assets/gt1-evo/cover.webp'
import AppIcon from '../components/AppIcon.vue'
import SheetPicture from '../components/SheetPicture.vue'
import type { CloseUpScene } from '../engine/CloseUpScene'
import { BUILD_SHEET, Phase, type GuideEntry } from '../engine/guide'
import type { ShowcaseScene } from '../engine/ShowcaseScene'
import { usePageHead } from '../pageHead'
import { savedBuilds, type SavedBuild } from '../progress'
import { findGuide, guides } from '../routes'

usePageHead({
  title: 'Sim rig assembly instructions: see every step in 3D',
  description:
    'Your sim rig came in pieces and the manual is flat drawings? See where every part and bolt goes. For Sim-Lab, Trak Racer, GT Omega and Next Level Racing.',
  path: '/',
  picture: cover,
})

let isGone = false

// Showcase: every Assembly builds itself, or the saved build waits at its Step.
const showcaseCanvas = useTemplateRef('showcaseCanvas')
const builds = ref<SavedBuild[]>([])
const heldStep = computed(() => builds.value[0]?.stepNumber)
const shown = shallowRef(guides[0]!)
const progress = ref(0)
const isPlaying = ref(true)
let showcase: ShowcaseScene | undefined

const showcaseInsets = (width: number, height: number) =>
  width < height * 1.2
    ? { left: 0, right: 0, top: 170, bottom: 250 }
    : { left: width * 0.37, right: width * 0.03, top: 36, bottom: 84 }

onMounted(async () => {
  // The prerendered HTML knows no saved builds, so they come in after mounting.
  builds.value = savedBuilds()
  shown.value = findGuide(builds.value[0]?.assemblyId ?? '') ?? guides[0]!
  isPlaying.value = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const { ShowcaseScene } = await import('../engine/ShowcaseScene')
  if (isGone || !showcaseCanvas.value) return
  showcase = new ShowcaseScene({
    canvas: showcaseCanvas.value,
    guides,
    start: shown.value,
    heldStep: heldStep.value,
    insets: showcaseInsets,
    onShow: (guide) => (shown.value = guide),
    onProgress: (next) => (progress.value = next),
  })
  if (!isPlaying.value) showcase.pause()
})

function togglePlaying() {
  isPlaying.value = !isPlaying.value
  if (isPlaying.value) showcase?.play()
  else showcase?.pause()
}

// Finder: search by brand or model.
const query = ref('')
const manufacturer = ref('')
const manufacturers = [...new Set(guides.map((guide) => guide.manufacturer))]

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Matches brand and model, with or without the spaces and dashes: "simlab", "gt1 evo". */
const matches = computed(() => {
  const words = normalize(query.value).split(' ')
  return guides.filter((guide) => {
    const text = normalize(`${guide.manufacturer} ${guide.name}`)
    const joined = text.replaceAll(' ', '')
    return (
      joined.includes(words.join('')) ||
      words.every((word) => text.includes(word) || joined.includes(word))
    )
  })
})
const found = computed(() =>
  matches.value.filter((guide) => !manufacturer.value || guide.manufacturer === manufacturer.value),
)
const filters = computed(() => [
  { label: 'All', value: '', count: matches.value.length },
  ...manufacturers.map((name) => ({
    label: name,
    value: name,
    count: matches.value.filter((guide) => guide.manufacturer === name).length,
  })),
])

function clearSearch() {
  query.value = ''
  manufacturer.value = ''
}

// Tiles: moving the pointer over a picture plays the build.
const buildSheets = import.meta.glob<string>('../assets/*/build.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const LAST_PICTURE = BUILD_SHEET.count - 1
const scrubbed = ref<{ id: string; picture: number }>()

const tiles = computed(() =>
  found.value.map((guide) => {
    const picture = scrubbed.value?.id === guide.id ? scrubbed.value.picture : undefined
    const savedStep = builds.value.find((build) => build.assemblyId === guide.id)?.stepNumber
    return {
      guide,
      savedStep,
      picture: picture ?? LAST_PICTURE,
      progress: progressOf(guide, picture, savedStep),
    }
  }),
)

function progressOf({ stepCount }: GuideEntry, picture?: number, savedStep?: number) {
  if (picture !== undefined) return (picture + 1) / BUILD_SHEET.count
  return savedStep && (savedStep - 1) / stepCount
}

function scrub(event: PointerEvent, id: string) {
  if (event.pointerType === 'touch') return
  const { left, width } = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const picture = Math.floor(((event.clientX - left) / width) * BUILD_SHEET.count)
  scrubbed.value = { id, picture: Math.max(0, Math.min(LAST_PICTURE, picture)) }
}

// Close-ups: one Phase each, on repeat.
const CLIPS = [
  {
    id: 'gt1-evo',
    stepNumber: 2,
    phase: Phase.SlotNuts,
    title: 'Tilt in the slot-nut',
    alt: 'A slot-nut tilts into the rail',
  },
  {
    id: 'p1x-pro',
    stepNumber: 2,
    phase: Phase.Bolts,
    title: 'Join the long rails',
    alt: 'A bolt goes through the long rail',
  },
  {
    id: 'tr160s',
    stepNumber: 15,
    phase: Phase.Bolts,
    title: 'Close the corner',
    alt: 'A screw goes through the corner bracket',
  },
].map((clip) => ({ ...clip, guide: findGuide(clip.id)! }))

const brandList = new Intl.ListFormat('en', { type: 'disjunction' }).format(manufacturers)
const closeUpSection = useTemplateRef('closeUpSection')
const closeUpCanvases = useTemplateRef<HTMLCanvasElement[]>('closeUpCanvases')
let closeUps: CloseUpScene | undefined
let closeUpObserver: IntersectionObserver | undefined

// Loads three more models, so wait until the section is near.
onMounted(() => {
  closeUpObserver = new IntersectionObserver(
    async (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      closeUpObserver?.disconnect()
      const { CloseUpScene } = await import('../engine/CloseUpScene')
      if (isGone) return
      closeUps = new CloseUpScene(
        CLIPS.map((clip, index) => ({ ...clip, canvas: closeUpCanvases.value![index]! })),
      )
    },
    { rootMargin: '400px' },
  )
  closeUpObserver.observe(closeUpSection.value!)
})

onBeforeUnmount(() => {
  isGone = true
  showcase?.dispose()
  closeUpObserver?.disconnect()
  closeUps?.dispose()
})
</script>

<template>
  <main>
    <section
      :aria-label="heldStep ? 'Your build' : 'Assemblies, building themselves'"
      class="relative h-172.5 overflow-hidden bg-stage wide:h-[clamp(540px,42vw,680px)] low:h-90"
    >
      <canvas
        ref="showcaseCanvas"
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
          {{ shown.manufacturer }}, {{ heldStep ? `step ${heldStep} of ${shown.stepCount}` : `${shown.stepCount} steps` }}
        </p>
        <RouterLink
          :to="{ name: shown.id, params: { stepNumber: heldStep ?? null } }"
          class="action mt-4.5 px-11 low:mt-2.5 low:min-h-14"
        >
          {{ heldStep ? `Go to step ${heldStep}` : 'Start building' }}
        </RouterLink>
      </div>

      <div
        v-if="heldStep"
        role="img"
        :aria-label="`Step ${heldStep} of ${shown.stepCount}`"
        class="page-gutter absolute inset-x-0 bottom-[clamp(30px,3vw,44px)] flex gap-0.75 wide:gap-1.5"
      >
        <span
          v-for="number in shown.stepCount"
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
            v-for="guide in guides"
            :key="guide.id"
            type="button"
            class="flex h-12 min-w-0 flex-1 items-center"
            :aria-label="`Show the ${guide.manufacturer} ${guide.name}`"
            :aria-current="guide === shown"
            @click="showcase?.show(guide)"
          >
            <span class="meter">
              <span
                class="block h-full bg-ink"
                :style="{ width: guide === shown ? `${progress * 100}%` : 0 }"
              />
            </span>
          </button>
        </div>
      </div>
    </section>

    <section
      aria-labelledby="finder-title"
      class="page-gutter mx-auto max-w-360 pt-10 pb-18 md:pt-[clamp(40px,3.9vw,56px)] md:pb-[clamp(72px,8vw,120px)]"
    >
      <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <h2 id="finder-title" class="section-title">{{ builds.length ? 'Build another' : 'Find yours' }}</h2>
        <label class="relative block min-w-[min(100%,280px)] flex-[0_1_460px]">
          <AppIcon name="search" class="pointer-events-none absolute top-5.5 left-6" />
          <input
            v-model="query"
            type="search"
            placeholder="Brand or model"
            aria-label="Search by brand or model"
            class="h-17 w-full rounded-full bg-tile pr-6 pl-16 text-[21px] font-semibold placeholder:text-mute"
            @input="manufacturer = ''"
          />
        </label>
      </div>
      <div
        role="group"
        aria-label="Brand"
        class="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:-mx-2 md:flex-wrap md:p-2"
      >
        <button
          v-for="filter in filters"
          :key="filter.value"
          type="button"
          class="flex min-h-12 flex-none items-center gap-2.5 rounded-full px-5 text-lg font-semibold"
          :class="filter.value === manufacturer ? 'bg-ink text-white' : 'bg-tile'"
          :aria-pressed="filter.value === manufacturer"
          @click="manufacturer = filter.value"
        >
          {{ filter.label }}
          <span class="tabular-nums opacity-70">{{ filter.count }}</span>
        </button>
      </div>
      <ul
        class="mt-[clamp(24px,2.6vw,36px)] grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-7 md:gap-y-11"
        :class="{ 'lg:grid-cols-4': guides.length > 12 }"
      >
        <li v-for="{ guide, savedStep, picture, progress: tileProgress } in tiles" :key="guide.id">
          <RouterLink
            :to="{ name: guide.id, params: { stepNumber: savedStep ?? null } }"
            class="block"
            @pointermove="scrub($event, guide.id)"
            @pointerleave="scrubbed = undefined"
          >
            <span class="relative block overflow-hidden rounded-[20px] bg-stage pt-3.5 pb-5 md:rounded-[28px] md:pt-0 md:pb-3">
              <SheetPicture
                :src="buildSheets[`../assets/${guide.id}/build.webp`]"
                :index="picture"
                :columns="BUILD_SHEET.columns"
              />
              <span
                v-if="tileProgress !== undefined"
                class="absolute inset-x-[7%] bottom-[7%] h-1.5 overflow-hidden rounded-full bg-line"
              >
                <span class="block h-full bg-ink" :style="{ width: `${tileProgress * 100}%` }" />
              </span>
            </span>
            <span class="mt-4 block text-xl leading-[1.15] font-bold tracking-tight md:text-[28px]">
              {{ guide.name }}
            </span>
            <span class="mt-1 flex flex-wrap gap-x-2.5 text-[15px] text-mute tabular-nums md:justify-between md:text-lg">
              <span>{{ guide.manufacturer }}</span>
              <span>{{ savedStep ? `Step ${savedStep} of ${guide.stepCount}` : `${guide.stepCount} steps` }}</span>
            </span>
          </RouterLink>
        </li>
      </ul>
      <div role="status">
        <template v-if="!found.length">
          <p class="text-[28px] leading-tight font-bold tracking-tight wrap-anywhere">
            No guide for “{{ query.trim() || manufacturer }}” yet
          </p>
          <button
            type="button"
            class="mt-5 min-h-14 rounded-full bg-tile px-7 text-[19px] font-bold"
            @click="clearSearch"
          >
            Show all {{ guides.length }}
          </button>
        </template>
      </div>
    </section>

    <section ref="closeUpSection" aria-labelledby="close-ups-title" class="bg-stage">
      <div class="page-gutter mx-auto max-w-360 py-[clamp(64px,8vw,120px)]">
        <h2 id="close-ups-title" class="section-title">See every bolt go in</h2>
        <ul class="mt-[clamp(28px,3.4vw,48px)] grid gap-7 md:grid-cols-3">
          <li v-for="clip in CLIPS" :key="clip.id">
            <canvas
              ref="closeUpCanvases"
              role="img"
              :aria-label="clip.alt"
              class="block aspect-square w-full rounded-[28px] bg-white"
            />
            <h3 class="mt-4.5 text-[22px] leading-tight font-bold">{{ clip.title }}</h3>
            <p class="mt-0.5 text-lg text-mute">{{ clip.guide.name }}, step {{ clip.stepNumber }}</p>
          </li>
        </ul>
        <p class="mt-[clamp(48px,5vw,72px)] text-[15px] text-mute">
          Unofficial. Not affiliated with {{ brandList }}.
        </p>
      </div>
    </section>
  </main>
</template>
