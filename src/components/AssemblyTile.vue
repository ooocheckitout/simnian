<script setup lang="ts">
import { computed, ref } from 'vue'
import { BUILD_SHEET, sheetUrl } from '../assemblies/pictures'
import type { Assembly } from '../assemblies/types'
import SheetPicture from './SheetPicture.vue'

const props = defineProps<{ assembly: Assembly; savedStep?: number }>()

const scrubbed = ref<number>()

const progress = computed(() => {
  if (scrubbed.value !== undefined) return (scrubbed.value + 1) / BUILD_SHEET.count
  if (props.savedStep) return (props.savedStep - 1) / props.assembly.steps.length
  return undefined
})

function scrub(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  const { left, width } = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const picture = Math.floor(((event.clientX - left) / width) * BUILD_SHEET.count)
  scrubbed.value = Math.max(0, Math.min(BUILD_SHEET.count - 1, picture))
}
</script>

<template>
  <RouterLink
    :to="{ name: 'assembly', params: { assemblyId: assembly.id, stepNumber: savedStep ?? null } }"
    class="block"
    @pointermove="scrub"
    @pointerleave="scrubbed = undefined"
  >
    <span class="relative block overflow-hidden rounded-[20px] bg-stage pt-3.5 pb-5 md:rounded-[28px] md:pt-0 md:pb-3">
      <SheetPicture
        :src="sheetUrl(assembly.id, 'build')"
        :index="scrubbed ?? BUILD_SHEET.count - 1"
        :columns="BUILD_SHEET.columns"
      />
      <span
        v-if="progress !== undefined"
        class="absolute inset-x-[7%] bottom-[7%] h-1.5 overflow-hidden rounded-full bg-line"
      >
        <span class="block h-full bg-ink" :style="{ width: `${progress * 100}%` }" />
      </span>
    </span>
    <span class="mt-4 block text-xl leading-[1.15] font-bold tracking-tight md:text-[28px]">
      {{ assembly.name }}
    </span>
    <span class="mt-1 flex flex-wrap gap-x-2.5 text-[15px] text-mute tabular-nums md:justify-between md:text-lg">
      <span>{{ assembly.manufacturer }}</span>
      <span>{{ savedStep ? `Step ${savedStep} of ${assembly.steps.length}` : `${assembly.steps.length} steps` }}</span>
    </span>
  </RouterLink>
</template>
