<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cn } from '@/utils/cn'

const props = defineProps<{
  expression: string
  label?: string
  class?: string
}>()

const container = ref<HTMLDivElement | null>(null)

let renderer: typeof import('temml').default | null = null
let cancelled = false

async function render() {
  if (!container.value) {
    return
  }

  if (!renderer) {
    const module = await import('temml')

    if (cancelled) {
      return
    }

    renderer = module.default
  }

  if (!container.value) {
    return
  }

  renderer.render(props.expression, container.value, {
    throwOnError: false,
    displayMode: true,
  })
}

onMounted(render)

watch(() => props.expression, render)

onBeforeUnmount(() => {
  cancelled = true
})
</script>

<template>
  <div class="flex flex-col gap-1">
    <span v-if="props.label" class="sr-only">{{ props.label }}</span>
    <div
      ref="container"
      :class="cn('text-foreground overflow-x-auto py-1 text-base', props.class)"
      role="math"
      :aria-label="props.label"
    />
  </div>
</template>
