<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { assemblies, findAssembly } from '../assemblies'
import { Phase } from '../assemblies/phases'
import type { CloseUpScene } from '../scene/CloseUpScene'

const CLIPS = [
  {
    assemblyId: 'gt1-evo',
    stepNumber: 2,
    phase: Phase.SlotNuts,
    title: 'Tilt in the slot-nut',
    alt: 'A slot-nut tilts into the rail',
  },
  {
    assemblyId: 'p1x-pro',
    stepNumber: 2,
    phase: Phase.Bolts,
    title: 'Join the long rails',
    alt: 'A bolt goes through the long rail',
  },
  {
    assemblyId: 'tr160s',
    stepNumber: 15,
    phase: Phase.Bolts,
    title: 'Close the corner',
    alt: 'A screw goes through the corner bracket',
  },
].map((clip) => ({ ...clip, assembly: findAssembly(clip.assemblyId)! }))

const manufacturers = new Intl.ListFormat('en', { type: 'disjunction' }).format(
  new Set(assemblies.map((assembly) => assembly.manufacturer)),
)

const section = useTemplateRef('section')
const canvases = useTemplateRef<HTMLCanvasElement[]>('canvases')
let scene: CloseUpScene | undefined
let isGone = false

// Loads three more models, so wait until the section is near.
const observer = new IntersectionObserver(
  async (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    observer.disconnect()
    const { CloseUpScene } = await import('../scene/CloseUpScene')
    if (isGone) return
    scene = new CloseUpScene(CLIPS.map((clip, index) => ({ ...clip, canvas: canvases.value![index]! })))
  },
  { rootMargin: '400px' },
)

onMounted(() => observer.observe(section.value!))
onBeforeUnmount(() => {
  isGone = true
  observer.disconnect()
  scene?.dispose()
})
</script>

<template>
  <section ref="section" aria-labelledby="close-ups-title" class="bg-stage">
    <div class="page-gutter mx-auto max-w-360 py-[clamp(64px,8vw,120px)]">
      <h2 id="close-ups-title" class="section-title">See every bolt go in</h2>
      <ul class="mt-[clamp(28px,3.4vw,48px)] grid gap-7 md:grid-cols-3">
        <li v-for="clip in CLIPS" :key="clip.assemblyId">
          <canvas
            ref="canvases"
            role="img"
            :aria-label="clip.alt"
            class="block aspect-square w-full rounded-[28px] bg-white"
          />
          <h3 class="mt-4.5 text-[22px] leading-tight font-bold">{{ clip.title }}</h3>
          <p class="mt-0.5 text-lg text-mute">{{ clip.assembly.name }}, step {{ clip.stepNumber }}</p>
        </li>
      </ul>
      <p class="mt-[clamp(48px,5vw,72px)] text-[15px] text-mute">
        Unofficial. Not affiliated with {{ manufacturers }}.
      </p>
    </div>
  </section>
</template>
