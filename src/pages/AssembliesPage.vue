<script setup lang="ts">
import { assemblies } from '../assemblies'

document.title = 'Simnian'
</script>

<template>
  <main class="mx-auto max-w-3xl px-4 py-12">
    <h1 class="text-3xl font-bold">Assembly guides</h1>
    <p class="mt-2 text-mute">
      Unofficial step-by-step 3D guides for sim racing hardware.
    </p>
    <ul class="mt-8 grid gap-4 sm:grid-cols-2">
      <li v-for="assembly in assemblies" :key="assembly.id">
        <RouterLink
          :to="{ name: 'assembly', params: { assemblyId: assembly.id } }"
          class="block border-[1.5px] border-ink bg-sheet p-4 hover:bg-tint"
        >
          <span class="block text-sm text-mute">{{ assembly.manufacturer }}</span>
          <span class="block text-xl font-bold">{{ assembly.name }}</span>
          <span class="mt-3 block text-accent">{{ assembly.steps.length }} steps</span>
        </RouterLink>
      </li>
    </ul>
  </main>
</template>
