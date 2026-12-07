<script setup lang="ts">
import type { ProcessResult } from '@/types/scheduler'
import type { MetricKey, ResultColumnKey } from '@/components/formula/formulaDefinitions'
import { Table2 } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { metricFormulas } from '@/components/formula/formulaDefinitions'
import MetricFormula from '@/components/formula/MetricFormula.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

const props = defineProps<{
  results: ProcessResult[]
  averages: {
    turnaroundTime: number
    waitingTime: number
    responseTime: number
  }
}>()

const { t, locale } = useI18n()

const columns: { key: ResultColumnKey; label: string; align: 'left' | 'right' }[] = [
  { key: 'label', label: 'process', align: 'left' },
  { key: 'arrivalTime', label: 'arrival', align: 'right' },
  { key: 'burstTime', label: 'burst', align: 'right' },
  { key: 'completionTime', label: 'completion', align: 'right' },
  { key: 'turnaroundTime', label: 'turnaround', align: 'right' },
  { key: 'waitingTime', label: 'waiting', align: 'right' },
  { key: 'responseTime', label: 'response', align: 'right' },
]

const metricColumns: MetricKey[] = ['turnaroundTime', 'waitingTime', 'responseTime']

function isMetric(key: ResultColumnKey): key is MetricKey {
  return (metricColumns as string[]).includes(key)
}

function cellValue(result: ProcessResult, key: ResultColumnKey) {
  return result[key]
}

function sourceValues(result: ProcessResult, metric: MetricKey): number[] {
  return metricFormulas(metric).formula.sources.map((s) => result[s] as number)
}

function averageValues(metric: MetricKey): number[] {
  return props.results.map((r) => r[metric])
}

type Highlight = { rowId: string | null; metric: MetricKey } | null
const highlight = ref<Highlight>(null)

function isHighlighted(resultId: string, columnKey: ResultColumnKey): boolean {
  if (!highlight.value) return false
  if (highlight.value.rowId) {
    return (
      highlight.value.rowId === resultId &&
      metricFormulas(highlight.value.metric).formula.sources.includes(
        columnKey as Exclude<ResultColumnKey, 'label'>,
      )
    )
  }
  return highlight.value.metric === columnKey
}

const averages = computed(() => props.averages)

function formatAverage(value: number): string {
  return new Intl.NumberFormat(locale.value, { maximumFractionDigits: 2 }).format(value)
}

const highlightClass = 'border-primary shadow-[inset_0_0_0_1px_var(--color-primary)]'
</script>

<template>
  <section class="flex min-w-0 flex-col gap-2">
    <div class="flex flex-col gap-1">
      <h2 class="flex items-center gap-2 text-base font-medium">
        <Table2 class="text-primary size-4" aria-hidden="true" />
        {{ t('educational.resultsTitle') }}
      </h2>
      <p class="text-muted-foreground text-sm">
        {{ t('educational.resultsDescription') }}
      </p>
    </div>

    <div class="border-primary/30 min-w-0 overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow class="hover:bg-transparent">
            <TableHead
              v-for="column in columns"
              :key="column.key"
              class="h-9 text-xs"
              :class="column.align === 'right' ? 'text-right' : 'pl-3 text-left'"
            >
              {{ t(`educational.table.${column.label}`) }}
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          <TableRow v-for="result in props.results" :key="result.id">
            <TableCell class="pl-3 font-medium">
              {{ result.label }}
            </TableCell>
            <template v-for="column in columns.slice(1)" :key="column.key">
              <TableCell
                v-if="isMetric(column.key)"
                class="text-right font-mono tabular-nums"
                :class="isHighlighted(result.id, column.key) ? highlightClass : ''"
                @mouseenter="highlight = { rowId: result.id, metric: column.key }"
                @mouseleave="highlight = null"
                @focusin="highlight = { rowId: result.id, metric: column.key }"
                @focusout="highlight = null"
              >
                <Tooltip>
                  <TooltipTrigger as-child>
                    <span tabindex="0" class="block outline-none">
                      {{ cellValue(result, column.key) }}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    <MetricFormula
                      tone="onDark"
                      :definition="metricFormulas(column.key).formula"
                      :values="sourceValues(result, column.key)"
                      :computed-value="result[column.key]"
                    />
                  </TooltipContent>
                </Tooltip>
              </TableCell>
              <TableCell
                v-else
                class="text-right font-mono tabular-nums"
                :class="isHighlighted(result.id, column.key) ? highlightClass : ''"
              >
                {{ cellValue(result, column.key) }}
              </TableCell>
            </template>
          </TableRow>
        </TableBody>

        <TableFooter>
          <TableRow class="hover:bg-transparent">
            <TableCell class="pl-3" :colspan="4">
              {{ t('educational.average') }}
            </TableCell>
            <TableCell
              v-for="metric in metricColumns"
              :key="metric"
              class="text-right font-mono tabular-nums"
              @mouseenter="highlight = { rowId: null, metric }"
              @mouseleave="highlight = null"
              @focusin="highlight = { rowId: null, metric }"
              @focusout="highlight = null"
            >
              <Tooltip>
                <TooltipTrigger as-child>
                  <span tabindex="0" class="block outline-none">
                    {{ formatAverage(averages[metric]) }}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <MetricFormula
                    tone="onDark"
                    :definition="metricFormulas(metric).average"
                    :values="averageValues(metric)"
                    :result="props.results"
                    :computed-value="averages[metric]"
                  />
                </TooltipContent>
              </Tooltip>
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  </section>
</template>
