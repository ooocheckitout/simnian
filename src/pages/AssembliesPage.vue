<script setup lang="ts">
import AssemblyFinder from '../components/AssemblyFinder.vue'
import CloseUpShowcase from '../components/CloseUpShowcase.vue'
import ShowcaseHero from '../components/ShowcaseHero.vue'
import { savedBuilds } from '../progress'

document.title = 'Simnian'

const builds = savedBuilds()
</script>

<template>
  <main>
    <ShowcaseHero :saved-build="builds[0]" />
    <AssemblyFinder :title="builds.length ? 'Build another' : 'Find yours'" :saved-builds="builds" />
    <CloseUpShowcase />
  </main>
</template>
