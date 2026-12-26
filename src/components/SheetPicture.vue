<script setup lang="ts">
// One picture out of a sheet of equal 4:3 pictures.
defineProps<{ src?: string; index: number; columns: number }>()
</script>

<template>
  <span class="relative block aspect-4/3 overflow-hidden">
    <img
      v-if="src && index >= 0"
      :src="src"
      alt=""
      class="absolute max-w-none"
      :style="{
        width: `${columns * 100}%`,
        left: `${(index % columns) * -100}%`,
        top: `${Math.floor(index / columns) * -100}%`,
      }"
    />
  </span>
</template>
