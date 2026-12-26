<script setup lang="ts">
import { computed, ref } from 'vue'
import { assemblies } from '../assemblies'
import { searchAssemblies } from '../assemblies/search'
import type { SavedBuild } from '../progress'
import AppIcon from './AppIcon.vue'
import AssemblyTile from './AssemblyTile.vue'

const props = defineProps<{ title: string; savedBuilds: SavedBuild[] }>()

const query = ref('')
const manufacturer = ref('')

const matches = computed(() => searchAssemblies(assemblies, query.value))
const found = computed(() =>
  matches.value.filter((assembly) => !manufacturer.value || assembly.manufacturer === manufacturer.value),
)
const filters = computed(() => [
  { label: 'All', value: '', count: matches.value.length },
  ...[...new Set(assemblies.map((assembly) => assembly.manufacturer))].map((name) => ({
    label: name,
    value: name,
    count: matches.value.filter((assembly) => assembly.manufacturer === name).length,
  })),
])

const savedStepOf = (assemblyId: string) =>
  props.savedBuilds.find((build) => build.assemblyId === assemblyId)?.stepNumber

function clear() {
  query.value = ''
  manufacturer.value = ''
}
</script>

<template>
  <section
    aria-labelledby="finder-title"
    class="page-gutter mx-auto max-w-360 pt-10 pb-18 md:pt-[clamp(40px,3.9vw,56px)] md:pb-[clamp(72px,8vw,120px)]"
  >
    <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <h2 id="finder-title" class="section-title">{{ title }}</h2>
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
      :class="{ 'lg:grid-cols-4': assemblies.length > 12 }"
    >
      <li v-for="assembly in found" :key="assembly.id">
        <AssemblyTile :assembly="assembly" :saved-step="savedStepOf(assembly.id)" />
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
          @click="clear"
        >
          Show all {{ assemblies.length }}
        </button>
      </template>
    </div>
  </section>
</template>
