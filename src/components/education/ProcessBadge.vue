<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { segmentColor, segmentTextColor } from '@/lib/gantt'

const props = defineProps<{ label: string }>()
</script>

<template>
  <Badge
    class="shrink-0 border-transparent font-mono"
    :style="{ backgroundColor: segmentColor(props.label), color: segmentTextColor(props.label) }"
  >
    {{ props.label }}
  </Badge>
</template>
