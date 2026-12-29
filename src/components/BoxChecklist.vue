<script setup lang="ts">
import { PARTS_COLUMNS } from '../engine/guide'
import type { GuideState } from './GuideLayout.vue'
import SheetPicture from './SheetPicture.vue'

const { state } = defineProps<{ state: GuideState }>()

function toggle(partNumber: string) {
  state.counted = state.counted.includes(partNumber)
    ? state.counted.filter((candidate) => candidate !== partNumber)
    : [...state.counted, partNumber]
}
</script>

<template>
  <div class="absolute inset-0 bg-stage pt-18 wide:pt-25 low:pt-18">
    <div class="h-full overflow-y-auto px-3.5 pt-1 wide:px-9 wide:pt-2 low:px-3.5">
      <section v-for="group in state.guide.box.groups" :key="group.name" class="mb-5.5">
        <h2 class="mb-2.5 text-lg leading-tight font-bold">{{ group.name }}</h2>
        <ul class="grid grid-cols-[repeat(auto-fill,minmax(108px,1fr))] gap-2.5 wide:grid-cols-[repeat(auto-fill,minmax(132px,1fr))]">
          <li v-for="part in group.parts" :key="part.partNumber">
            <button
              type="button"
              class="relative flex h-29 w-full justify-center overflow-hidden rounded-2xl text-left"
              :class="state.counted.includes(part.partNumber) ? 'bg-accent' : 'bg-white'"
              :aria-pressed="state.counted.includes(part.partNumber)"
              :aria-label="`${part.quantity}, ${part.name}, ${part.partNumber}`"
              @click="toggle(part.partNumber)"
            >
              <SheetPicture
                :src="state.guide.pictures.partsSheet"
                :index="state.guide.partNumbers.indexOf(part.picture?.partNumber ?? part.partNumber)"
                :columns="PARTS_COLUMNS"
                class="mt-2.25 h-15.5"
                :style="{ scale: part.picture?.scale }"
              />
              <span class="absolute right-10 bottom-2 left-2.75 text-sm leading-[1.15] font-semibold wrap-anywhere">
                {{ part.name }}
              </span>
              <span class="absolute right-2.75 bottom-1.25 text-xl leading-[1.15] font-bold">
                {{ part.quantity }}
              </span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
