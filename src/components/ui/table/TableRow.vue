<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <tr
    data-slot="table-row"
    :class="
      cn(
        'hover:bg-primary/5 data-[state=selected]:bg-primary/10 border-primary/25 border-b transition-colors has-aria-expanded:bg-primary/5',
        props.class,
      )
    "
  >
    <slot />
  </tr>
</template>
