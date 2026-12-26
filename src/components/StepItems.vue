<script setup lang="ts">
import type { Step } from '../assemblies/types'

defineProps<{ step: Step; manufacturer: string }>()
const emit = defineEmits<{ highlight: [partNumber?: string] }>()
</script>

<template>
  <section class="cut-corners mb-3.5 border-[1.5px] border-ink px-3.5 pt-3 pb-3.5">
    <h3 class="mb-2 text-sm text-mute">
      {{ step.itemsTitle ?? 'Exact labels' }}, manual page {{ Math.floor(step.page) }}
    </h3>
    <table class="w-full">
      <tbody>
        <tr
          v-for="item in step.items"
          :key="item.partNumber ?? item.label"
          class="border-t border-line align-top"
          :class="{ 'hover:bg-tint': item.partNumber }"
          @mouseenter="emit('highlight', item.partNumber)"
          @mouseleave="emit('highlight')"
        >
          <td v-if="item.partNumber" class="w-13 py-1.5 pr-3 font-semibold whitespace-nowrap text-accent">
            {{ item.partNumber }}
          </td>
          <td class="py-1.5">{{ item.label }}</td>
          <td class="py-1.5 pl-3 text-right whitespace-nowrap tabular-nums">{{ item.quantity }}</td>
        </tr>
      </tbody>
    </table>
    <div class="flex flex-wrap gap-x-2">
      <strong v-if="step.buildTwice" class="mt-2.5 bg-ink px-2.5 py-1 font-normal text-white">
        BUILD 2X
      </strong>
      <strong
        v-if="step.dimension && !step.isFinished"
        class="mt-2.5 bg-ink px-2.5 py-1 font-normal text-white"
      >
        {{ step.dimension.label }}
      </strong>
    </div>
    <blockquote v-if="step.quote" class="mt-3 bg-tint px-3 py-2.5">
      “{{ step.quote.text }}”
      <cite class="text-sm text-mute not-italic">
        {{ manufacturer }} manual, page {{ step.quote.page }}
      </cite>
    </blockquote>
  </section>
</template>
