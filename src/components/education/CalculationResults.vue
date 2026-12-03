<script setup lang="ts">
import type { ProcessResult } from '@/types/scheduler'
import { Table2 } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const props = defineProps<{
  results: ProcessResult[]
  averages: {
    turnaroundTime: number
    waitingTime: number
    responseTime: number
  }
}>()

const { t } = useI18n()

const columns = [
  { key: 'label', label: 'process', align: 'left' },
  { key: 'arrivalTime', label: 'arrival', align: 'right' },
  { key: 'burstTime', label: 'burst', align: 'right' },
  { key: 'completionTime', label: 'completion', align: 'right' },
  { key: 'turnaroundTime', label: 'turnaround', align: 'right' },
  { key: 'waitingTime', label: 'waiting', align: 'right' },
  { key: 'responseTime', label: 'response', align: 'right' },
] as const

function cellValue(result: ProcessResult, key: (typeof columns)[number]['key']) {
  return result[key]
}

const averages = props.averages
</script>

<template>
  <section class="flex min-w-0 flex-col gap-2">
    <div class="flex flex-col gap-1">
      <h2 class="flex items-center gap-2 text-base font-medium">
        <Table2 class="text-muted-foreground size-4" aria-hidden="true" />
        {{ t('educational.resultsTitle') }}
      </h2>
      <p class="text-muted-foreground text-sm">
        {{ t('educational.resultsDescription') }}
      </p>
    </div>

    <div class="border-border min-w-0 overflow-hidden rounded-xl border">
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
            <TableCell
              v-for="column in columns.slice(1)"
              :key="column.key"
              class="text-right font-mono tabular-nums"
            >
              {{ cellValue(result, column.key) }}
            </TableCell>
          </TableRow>
        </TableBody>

        <TableFooter>
          <TableRow class="hover:bg-transparent">
            <TableCell class="pl-3" :colspan="4">
              {{ t('educational.average') }}
            </TableCell>
            <TableCell class="text-right font-mono tabular-nums">
              {{ averages.turnaroundTime }}
            </TableCell>
            <TableCell class="text-right font-mono tabular-nums">
              {{ averages.waitingTime }}
            </TableCell>
            <TableCell class="text-right font-mono tabular-nums">
              {{ averages.responseTime }}
            </TableCell>
          </TableRow>
        </TableFooter>

        <TableCaption class="px-3 pb-3 text-left">
          {{ t('educational.resultsPlaceholderNote') }}
        </TableCaption>
      </Table>
    </div>
  </section>
</template>
