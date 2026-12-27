<script setup lang="ts">
import AssemblyFinder from '../components/AssemblyFinder.vue'
import CloseUpShowcase from '../components/CloseUpShowcase.vue'
import ShowcaseHero from '../components/ShowcaseHero.vue'
import { savedBuilds } from '../progress'

// Same as the title in index.html.
document.title = 'Sim rig assembly guides: Sim-Lab, Trak Racer, GT Omega, Next Level Racing'

const builds = savedBuilds()
</script>

<template>
  <main>
    <ShowcaseHero :saved-build="builds[0]" />
    <AssemblyFinder :title="builds.length ? 'Build another' : 'Find yours'" :saved-builds="builds" />
    <CloseUpShowcase />
  </main>
</template>
