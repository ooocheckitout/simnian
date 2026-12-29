<script setup lang="ts">
import { computed, useTemplateRef, watch } from 'vue'
import { PARTS_COLUMNS, partPictureIndex, sheetUrl } from '../assemblies/pictures'
import type { Assembly, ToolPicture } from '../assemblies/types'
import { searchResult } from '../searchResults'
import AppIcon from './AppIcon.vue'
import ItemTile from './ItemTile.vue'
import SheetPicture from './SheetPicture.vue'

const props = defineProps<{
  assembly: Assembly
  stepNumber: number
  isManualOpen: boolean
  manualPage: number
}>()
const emit = defineEmits<{ browse: []; toggleManual: [] }>()
/** Label of the picked item. */
const picked = defineModel<string>('picked')
/** Position of the chosen seat, on a Step that sets the seat gap. */
const seat = defineModel<number>('seat', { required: true })

const toolUrls = import.meta.glob<string>('../assets/tools/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const toolUrl = (picture: ToolPicture) => toolUrls[`../assets/tools/${picture}.webp`]

const panel = useTemplateRef('panel')
watch(
  () => props.stepNumber,
  () => panel.value?.scrollTo({ top: 0 }),
)

const step = computed(() => props.assembly.steps[props.stepNumber - 1]!)
const isFirst = computed(() => props.stepNumber === 1)
const isSeatStep = computed(() => !isFirst.value && !!step.value.isFinished && !!step.value.dimension)

const items = computed(() =>
  isFirst.value
    ? props.assembly.box.tools.map((tool) => ({
        id: tool.name,
        name: tool.label,
        description: tool.size ? `${tool.name}, ${tool.size}` : tool.name,
        tool: tool.picture,
      }))
    : step.value.items.map(({ partNumber, label, quantity }) => ({
        id: partNumber ?? label,
        name: partNumber ?? label,
        description: label,
        // The tiles show plain counts: "4X" and "X4" both read as 4.
        quantity: quantity.replace('X/2x*', '+2*').replace(/^x|x$/i, ''),
        tool: undefined,
      })),
)
const itemsTitle = computed(() => {
  if (isFirst.value) return 'Tools'
  if (/one foot/.test(step.value.itemsTitle ?? '')) return 'Parts for one foot'
  return step.value.buildTwice ? 'Parts for one. Make two.' : 'Parts'
})
const hasLongNames = computed(() =>
  items.value.some(({ name }) => name.length > (isFirst.value ? 14 : 6)),
)
const pickedDescription = computed(
  () => items.value.find(({ id }) => id === picked.value)?.description,
)
</script>

<template>
  <div ref="panel" class="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-4 wide:px-11 wide:pt-7.5 wide:pb-1 low:px-5 low:pt-2">
    <div class="flex min-h-12 items-center justify-between gap-3">
      <span class="font-semibold text-mute tabular-nums">
        Step {{ stepNumber }} of {{ assembly.steps.length }}
      </span>
      <button type="button" class="text-button" @click="emit('browse')">
        All steps <AppIcon name="grid" />
      </button>
    </div>
    <h1 class="title mt-0.5 text-[27px] leading-[1.08] wide:mt-4.5 wide:text-4xl low:mt-0.5 low:text-[27px]">
      {{ isFirst ? `${assembly.manufacturer} ${assembly.name} assembly instructions` : step.title }}
    </h1>
    <p class="mt-3 text-pretty text-text">
      <template v-if="isFirst">{{ searchResult(assembly.id).description }}</template>
      <template v-else>
        {{ step.description }}
        <template v-if="step.quote">“{{ step.quote.text }}”</template>
      </template>
    </p>
    <p v-if="isFirst" class="mt-3 text-pretty text-text">
      Start here: check the box against this list. Tap what you have counted.
    </p>

    <template v-if="isSeatStep">
      <h2 class="mt-5.5 mb-2.5 text-lg font-bold">Which seat do you have?</h2>
      <ul class="grid gap-1">
        <li v-for="(item, index) in step.items" :key="item.label">
          <button
            type="button"
            class="flex min-h-11 w-full items-center justify-between gap-3 rounded-[14px] px-4 text-left font-semibold"
            :class="index === seat ? 'bg-accent' : 'bg-tile'"
            :aria-pressed="index === seat"
            @click="seat = index"
          >
            {{ item.label }}
            <span class="font-bold whitespace-nowrap tabular-nums">{{ parseInt(item.quantity) }} mm</span>
          </button>
        </li>
      </ul>
    </template>
    <template v-else-if="items.length">
      <div class="mt-5.5 flex min-h-6.5 items-baseline justify-between gap-3">
        <h2 class="flex-none text-lg font-bold">{{ itemsTitle }}</h2>
        <span class="text-right font-semibold text-mute" aria-live="polite">{{ pickedDescription }}</span>
      </div>
      <ul
        class="mt-2.5 grid gap-2.5"
        :class="hasLongNames ? 'grid-cols-2' : items.length < 5 ? 'grid-cols-3 wide:grid-cols-2' : 'grid-cols-3'"
      >
        <li v-for="item in items" :key="item.id">
          <ItemTile
            :name="item.name"
            :quantity="'quantity' in item ? item.quantity : undefined"
            :is-marked="item.id === picked"
            :aria-label="[item.description, item.name, 'quantity' in item && item.quantity].filter(Boolean).join(', ')"
            @click="picked = item.id === picked ? undefined : item.id"
          >
            <img v-if="item.tool" :src="toolUrl(item.tool)" alt="" class="h-12.5 w-2/3 object-contain" />
            <SheetPicture
              v-else
              :src="sheetUrl(assembly.id, 'parts')"
              :index="partPictureIndex(assembly.id, item.id)"
              :columns="PARTS_COLUMNS"
              class="h-12.5"
            />
          </ItemTile>
        </li>
      </ul>
    </template>

    <template v-if="isFirst">
      <h2 class="mt-5.5 mb-2.5 text-lg font-bold">The whole build</h2>
      <picture>
        <source :srcset="`/build/${assembly.id}.webp`" media="(prefers-reduced-motion: reduce)" />
        <img
          :src="`/build/${assembly.id}.gif`"
          :alt="`${assembly.manufacturer} ${assembly.name} assembly, from the first part to the finished build`"
          width="640"
          height="480"
          loading="lazy"
          class="h-auto w-full rounded-[20px]"
        />
      </picture>
    </template>

    <button type="button" class="text-button mt-3" :aria-pressed="isManualOpen" @click="emit('toggleManual')">
      <AppIcon name="manual" />
      {{ isManualOpen ? (isFirst ? 'Back to the parts' : 'Back to the 3D model') : `Manual page ${manualPage}` }}
    </button>
  </div>
</template>
