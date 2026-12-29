<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { STEPS_COLUMNS } from '../engine/guide'
import AppIcon from './AppIcon.vue'
import type { GuideState } from './GuideLayout.vue'
import SheetPicture from './SheetPicture.vue'

defineProps<{ state: GuideState }>()
const emit = defineEmits<{ open: [stepNumber: number]; close: [] }>()

const dialog = useTemplateRef('dialog')
onMounted(() => {
  dialog.value?.showModal()
  dialog.value?.querySelector('[aria-current="step"]')?.scrollIntoView({ block: 'center' })
})
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="steps-title"
    class="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-white px-4 pb-7 text-ink wide:px-11"
    @close="emit('close')"
  >
    <div class="sticky top-0 z-1 flex items-center justify-between gap-4 bg-white py-3.5 wide:py-5">
      <h2 id="steps-title" class="title text-3xl leading-tight wide:text-[40px]">
        {{ state.guide.name }}, all steps
      </h2>
      <button
        type="button"
        class="grid size-14 flex-none place-content-center rounded-full bg-tile"
        aria-label="Close all steps"
        @click="dialog?.close()"
      >
        <AppIcon name="close" />
      </button>
    </div>
    <ol class="mt-2 grid grid-cols-2 gap-x-3 gap-y-4 wide:grid-cols-[repeat(auto-fill,minmax(160px,1fr))] wide:gap-x-3.5 wide:gap-y-4.5">
      <li v-for="(step, index) in state.guide.steps" :key="step.page">
        <button
          type="button"
          class="group block w-full text-left"
          :aria-current="index + 1 === state.stepNumber ? 'step' : undefined"
          @click="emit('open', index + 1)"
        >
          <span
            class="relative flex aspect-5/4 items-end rounded-[18px] bg-tile px-[4%] pb-[5%] group-aria-[current=step]:ring-5 group-aria-[current=step]:ring-accent wide:aspect-square"
          >
            <SheetPicture
              :src="state.guide.pictures.stepsSheet"
              :index="index"
              :columns="STEPS_COLUMNS"
              class="w-full"
            />
            <span class="absolute top-2 left-3 font-bold">{{ index + 1 }}</span>
            <svg
              v-if="index + 1 < state.stepNumber"
              viewBox="0 0 24 24"
              role="img"
              aria-label="Built"
              class="absolute top-2 right-2.5 size-6"
            >
              <circle cx="12" cy="12" r="11" class="fill-ink" />
              <path d="M7 12.5l3.4 3.4L17 9" class="fill-none stroke-white stroke-[2.4]" />
            </svg>
          </span>
          <span class="mt-2 block min-h-[2.4em] text-[15px] leading-[1.2] font-semibold text-pretty">
            {{ step.title }}
          </span>
        </button>
      </li>
    </ol>
  </dialog>
</template>
