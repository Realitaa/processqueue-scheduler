<script setup lang="ts">
import type { ComparisonRow } from '@/lib/comparison'
import type { AlgorithmId, ProcessRow } from '@/types/scheduler'
import { ChevronDown, Scale, Trophy } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useDecisionReason } from '@/composables/useDecisionReason'
import { COMPARISON_METRICS } from '@/lib/comparison'

const props = defineProps<{
  rows: ComparisonRow[]
  algorithmId: AlgorithmId
  timeQuantum: number
  processes: ProcessRow[]
}>()

const emit = defineEmits<{
  (event: 'select', id: AlgorithmId): void
}>()

const { t } = useI18n()
const { formatNumber } = useDecisionReason()

const open = ref(false)

const priorities = computed(() =>
  props.processes.map((process) => `${process.label} = ${process.priority}`).join(', '),
)
</script>

<template>
  <Collapsible v-model:open="open" as="section" class="flex min-w-0 flex-col gap-2">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-col gap-1">
        <h2 class="flex items-center gap-2 text-base font-medium">
          <Scale class="text-primary size-4" aria-hidden="true" />
          {{ t('comparison.title') }}
        </h2>
        <p class="text-muted-foreground text-sm">{{ t('comparison.description') }}</p>
      </div>
      <CollapsibleTrigger as-child>
        <Button variant="outline" size="sm">
          {{ open ? t('comparison.hide') : t('comparison.show') }}
          <ChevronDown
            data-icon="inline-end"
            class="transition-transform motion-reduce:transition-none"
            :class="open ? 'rotate-180' : ''"
          />
        </Button>
      </CollapsibleTrigger>
    </div>

    <CollapsibleContent class="flex min-w-0 flex-col gap-2">
      <div class="border-primary/30 min-w-0 overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow class="hover:bg-transparent">
              <TableHead class="h-9 pl-3 text-xs">{{ t('comparison.algorithm') }}</TableHead>
              <TableHead
                v-for="metric in COMPARISON_METRICS"
                :key="metric"
                class="h-9 text-right text-xs"
              >
                {{ t(`comparison.metrics.${metric}`) }}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="row in props.rows"
              :key="row.id"
              :class="row.id === props.algorithmId ? 'bg-primary/5' : ''"
            >
              <TableCell class="pl-3">
                <span v-if="row.id === props.algorithmId" class="flex items-center gap-2">
                  <span class="font-medium"
                    ><span class="sm:hidden">{{ row.shortName }}</span>
                    <span class="hidden sm:inline">{{ row.name }}</span></span
                  >
                  <Badge variant="secondary">{{ t('comparison.current') }}</Badge>
                </span>
                <Button
                  v-else
                  variant="link"
                  size="sm"
                  class="h-auto p-0"
                  :aria-label="t('comparison.open', { name: row.name })"
                  @click="emit('select', row.id)"
                >
                  <span class="sm:hidden">{{ row.shortName }}</span>
                  <span class="hidden sm:inline">{{ row.name }}</span>
                </Button>
              </TableCell>
              <TableCell
                v-for="metric in COMPARISON_METRICS"
                :key="metric"
                class="text-right font-mono tabular-nums"
              >
                <span
                  class="inline-flex items-center gap-1"
                  :class="row.best.includes(metric) ? 'font-semibold' : ''"
                >
                  <template v-if="row.best.includes(metric)">
                    <Trophy class="text-primary size-3" aria-hidden="true" />
                    <span class="sr-only">{{ t('comparison.best') }}</span>
                  </template>
                  {{ formatNumber(row.values[metric]) }}
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      <p class="text-muted-foreground text-xs leading-relaxed">
        <Trophy class="text-primary inline size-3" aria-hidden="true" />
        {{ t('comparison.legend', { quantum: props.timeQuantum }) }}
        {{ t('comparison.priorities', { list: priorities }) }}
      </p>
    </CollapsibleContent>
  </Collapsible>
</template>
