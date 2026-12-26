<script setup lang="ts">
defineProps<{ name: string; quantity?: string; isMarked: boolean }>()
</script>

<template>
  <button
    type="button"
    class="relative flex h-25 w-full justify-center rounded-2xl pt-2.75"
    :class="isMarked ? 'bg-accent' : 'bg-tile text-mute'"
    :aria-pressed="isMarked"
  >
    <slot />
    <span class="absolute bottom-2.25 left-2.75 text-sm font-semibold whitespace-nowrap">{{ name }}</span>
    <span class="absolute right-2.75 bottom-1.5 text-lg leading-6 font-bold text-ink">{{ quantity }}</span>
  </button>
</template>
