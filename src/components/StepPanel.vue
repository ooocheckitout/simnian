<script setup lang="ts">
import { computed, useTemplateRef, watch } from 'vue'
import { PARTS_COLUMNS, type ToolPicture } from '../engine/guide'
import AppIcon from './AppIcon.vue'
import type { GuideState } from './GuideLayout.vue'
import SheetPicture from './SheetPicture.vue'

const { state } = defineProps<{ state: GuideState }>()

const toolUrls = import.meta.glob<string>('../assets/tools/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const toolUrl = (picture: ToolPicture) => toolUrls[`../assets/tools/${picture}.webp`]

const panel = useTemplateRef('panel')
watch(
  () => state.stepNumber,
  () => panel.value?.scrollTo({ top: 0 }),
)

const isManualOpen = computed(() => state.view === 'manual')
const isFirst = computed(() => state.stepNumber === 1)
const isSeatStep = computed(() => !isFirst.value && !!state.step.isFinished && !!state.step.dimension)

const items = computed(() =>
  isFirst.value
    ? state.guide.box.tools.map((tool) => ({
        id: tool.name,
        name: tool.label,
        description: tool.size ? `${tool.name}, ${tool.size}` : tool.name,
        quantity: undefined,
        tool: tool.picture,
      }))
    : state.step.items.map(({ partNumber, label, quantity }) => ({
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
  if (/one foot/.test(state.step.itemsTitle ?? '')) return 'Parts for one foot'
  return state.step.buildTwice ? 'Parts for one. Make two.' : 'Parts'
})
const hasLongNames = computed(() =>
  items.value.some(({ name }) => name.length > (isFirst.value ? 14 : 6)),
)
const pickedDescription = computed(
  () => items.value.find(({ id }) => id === state.picked)?.description,
)
</script>

<template>
  <div ref="panel" class="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-4 wide:px-11 wide:pt-7.5 wide:pb-1 low:px-5 low:pt-2">
    <div class="flex min-h-12 items-center justify-between gap-3">
      <span class="font-semibold text-mute tabular-nums">
        Step {{ state.stepNumber }} of {{ state.guide.stepCount }}
      </span>
      <button type="button" class="text-button" @click="state.isBrowsing = true">
        All steps <AppIcon name="grid" />
      </button>
    </div>
    <h1 class="title mt-0.5 text-[27px] leading-[1.08] wide:mt-4.5 wide:text-4xl low:mt-0.5 low:text-[27px]">
      {{ isFirst ? `${state.guide.manufacturer} ${state.guide.name} assembly instructions` : state.step.title }}
    </h1>
    <p class="mt-3 text-pretty text-text">
      <template v-if="isFirst">{{ state.guide.problem }}</template>
      <template v-else>
        {{ state.step.description }}
        <template v-if="state.step.quote">“{{ state.step.quote.text }}”</template>
      </template>
    </p>
    <p v-if="isFirst" class="mt-3 text-pretty text-text">
      Start here: check the box against this list. Tap what you have counted.
    </p>

    <template v-if="isSeatStep">
      <h2 class="mt-5.5 mb-2.5 text-lg font-bold">Which seat do you have?</h2>
      <ul class="grid gap-1">
        <li v-for="(item, index) in state.step.items" :key="item.label">
          <button
            type="button"
            class="flex min-h-11 w-full items-center justify-between gap-3 rounded-[14px] px-4 text-left font-semibold"
            :class="index === state.seat ? 'bg-accent' : 'bg-tile'"
            :aria-pressed="index === state.seat"
            @click="state.seat = index"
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
          <button
            type="button"
            class="relative flex h-25 w-full justify-center rounded-2xl pt-2.75"
            :class="item.id === state.picked ? 'bg-accent' : 'bg-tile text-mute'"
            :aria-pressed="item.id === state.picked"
            :aria-label="[item.description, item.name, item.quantity].filter(Boolean).join(', ')"
            @click="state.picked = item.id === state.picked ? undefined : item.id"
          >
            <img v-if="item.tool" :src="toolUrl(item.tool)" alt="" class="h-12.5 w-2/3 object-contain" />
            <SheetPicture
              v-else
              :src="state.guide.pictures.partsSheet"
              :index="state.guide.partNumbers.indexOf(item.id)"
              :columns="PARTS_COLUMNS"
              class="h-12.5"
            />
            <span class="absolute bottom-2.25 left-2.75 text-sm font-semibold whitespace-nowrap">{{ item.name }}</span>
            <span class="absolute right-2.75 bottom-1.5 text-lg leading-6 font-bold text-ink">{{ item.quantity }}</span>
          </button>
        </li>
      </ul>
    </template>

    <template v-if="isFirst">
      <h2 class="mt-5.5 mb-2.5 text-lg font-bold">The whole build</h2>
      <div class="[&_img]:h-auto [&_img]:w-full [&_img]:rounded-[20px]">
        <slot />
      </div>
    </template>

    <button type="button" class="text-button mt-3" :aria-pressed="isManualOpen" @click="state.view = isManualOpen ? 'step' : 'manual'">
      <AppIcon name="manual" />
      {{ isManualOpen ? (isFirst ? 'Back to the parts' : 'Back to the 3D model') : `Manual page ${state.manualPage}` }}
    </button>
  </div>
</template>
