<script setup lang="ts">
import { computed } from 'vue'
import { manualPageUrl } from '../assemblies/pictures'
import type { Assembly } from '../assemblies/types'

const props = defineProps<{ assembly: Assembly; page: number }>()

const picture = computed(() => manualPageUrl(props.assembly.id, props.page))
const pdfUrl = computed(() => `${props.assembly.manualUrl}#page=${props.page}`)
</script>

<template>
  <div class="absolute inset-0 bg-stage px-2.5 pt-18 pb-2.5 wide:px-9 wide:pt-26 wide:pb-9 low:px-2.5 low:pt-18 low:pb-2.5">
    <a
      v-if="picture"
      :href="pdfUrl"
      target="_blank"
      rel="noopener"
      class="flex size-full items-center justify-center"
      :aria-label="`Page ${page} of the ${assembly.manufacturer} manual. Opens the PDF.`"
    >
      <img :src="picture" alt="" class="max-h-full max-w-full rounded-xl bg-white" />
    </a>
    <iframe
      v-else
      :src="`${pdfUrl}&toolbar=0&navpanes=0&view=Fit`"
      :title="`Page ${page} of the ${assembly.manufacturer} manual`"
      class="size-full rounded-xl bg-white"
    />
  </div>
</template>
