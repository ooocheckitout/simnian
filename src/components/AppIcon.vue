<script setup lang="ts">
const OUTLINES = {
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  replay: 'M19 12a7 7 0 1 1-2.1-5M19.5 3v5h-5',
  search: 'M15.2 15.2L21 21M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0',
  manual: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
}
const SHAPES = {
  play: 'M8 5l12 7-12 7z',
  pause: 'M7 5h4v14H7zM13 5h4v14h-4z',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
}

const { name } = defineProps<{ name: keyof typeof OUTLINES | keyof typeof SHAPES }>()
</script>

<template>
  <svg viewBox="0 0 24 24" class="size-6 flex-none" aria-hidden="true">
    <path v-if="name in SHAPES" :d="SHAPES[name as keyof typeof SHAPES]" fill="currentColor" />
    <path
      v-else
      :d="OUTLINES[name as keyof typeof OUTLINES]"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>
