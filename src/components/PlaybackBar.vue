<script setup lang="ts">
defineProps<{ label: string; isActive: boolean; progress: number }>()
const emit = defineEmits<{ seek: [progress: number]; replay: [] }>()
</script>

<template>
  <div
    class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3.5 bg-paper px-4 pt-1 pb-2 compact:gap-x-2.5"
  >
    <span class="block h-5.5 truncate leading-5.5 font-semibold compact:text-sm compact:leading-5.5">
      <span
        v-if="isActive"
        class="mr-2 inline-block size-3 border border-ink bg-highlight"
      />{{ label }}
    </span>
    <input
      type="range"
      min="0"
      max="1"
      step="0.002"
      :value="progress"
      class="col-start-1 block h-7 w-full accent-accent"
      aria-label="Position in this step's animation"
      @input="emit('seek', Number(($event.target as HTMLInputElement).value))"
    />
    <button
      class="control col-start-2 row-span-2 row-start-1 hover:bg-tint compact:w-11 compact:px-0"
      aria-label="Replay this step"
      @click="emit('replay')"
    >
      <span class="compact:hidden">Replay</span>
      <svg
        viewBox="0 0 24 24"
        class="m-auto hidden size-5.5 compact:block"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        aria-hidden="true"
      >
        <path d="M19 12a7 7 0 1 1-2.1-5" />
        <path d="M19.5 3v5h-5" />
      </svg>
    </button>
  </div>
</template>
