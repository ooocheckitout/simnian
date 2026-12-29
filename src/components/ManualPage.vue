<script setup lang="ts">
import { computed } from 'vue'
import type { GuideState } from './GuideLayout.vue'

const { state } = defineProps<{ state: GuideState }>()

const picture = computed(() => state.guide.pictures.manualPage(state.manualPage))
const pdfUrl = computed(() => `${state.guide.manualUrl}#page=${state.manualPage}`)
</script>

<template>
  <div class="absolute inset-0 bg-stage px-2.5 pt-18 pb-2.5 wide:px-9 wide:pt-26 wide:pb-9 low:px-2.5 low:pt-18 low:pb-2.5">
    <a
      v-if="picture"
      :href="pdfUrl"
      target="_blank"
      rel="noopener"
      class="flex size-full items-center justify-center"
      :aria-label="`Page ${state.manualPage} of the ${state.guide.manufacturer} manual. Opens the PDF.`"
    >
      <img :src="picture" alt="" class="max-h-full max-w-full rounded-xl bg-white" />
    </a>
    <iframe
      v-else
      :src="`${pdfUrl}&toolbar=0&navpanes=0&view=Fit`"
      :title="`Page ${state.manualPage} of the ${state.guide.manufacturer} manual`"
      class="size-full rounded-xl bg-white"
    />
  </div>
</template>
