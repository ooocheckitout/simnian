<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ url: string; page: number }>()

const isOpen = ref(false)
</script>

<template>
  <p class="mb-3.5 compact:mb-2.5">
    <a :href="`${url}#page=${page}`" target="_blank" rel="noopener" class="text-accent underline">
      Open page {{ page }} of the original manual
    </a>
  </p>
  <details
    class="mb-3.5"
    @toggle="isOpen = ($event.currentTarget as HTMLDetailsElement).open"
  >
    <summary class="cursor-pointer py-1.5 font-semibold text-accent">
      Show the original manual page
    </summary>
    <iframe
      v-if="isOpen"
      :key="page"
      :src="`${url}#page=${page}&toolbar=0&navpanes=0&view=Fit`"
      :title="`Manual page ${page}`"
      class="mb-2 aspect-5/4 w-full border border-line bg-paper"
    />
  </details>
</template>
