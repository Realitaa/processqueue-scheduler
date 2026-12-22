<script setup lang="ts">
import type { AlgorithmId, DecisionCandidate, SchedulingDecision } from '@/types/scheduler'
import type { SelectionCriterion } from '@/algorithms/decisions'
import { Check, CircleQuestionMark } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { criterionValue, SELECTION_CRITERIA } from '@/algorithms/decisions'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useDecisionReason } from '@/composables/useDecisionReason'
import ProcessBadge from './ProcessBadge.vue'

const props = defineProps<{
  algorithmId: AlgorithmId
  decision: SchedulingDecision | null
}>()

const { t } = useI18n()
const { reasonText, formatNumber } = useDecisionReason()

/** Values worth comparing for each algorithm; the deciding one comes last. */
const COLUMNS: Record<AlgorithmId, SelectionCriterion[]> = {
  fcfs: ['burstTime', 'arrivalTime'],
  'sjf-nonpreemptive': ['arrivalTime', 'burstTime'],
  'sjf-preemptive': ['arrivalTime', 'remainingTime'],
  'priority-nonpreemptive': ['arrivalTime', 'priority'],
  'priority-preemptive': ['arrivalTime', 'priority'],
  'round-robin': ['remainingTime', 'queuePosition'],
  hrn: ['arrivalTime', 'burstTime', 'responseRatio'],
}

const columns = computed(() => COLUMNS[props.algorithmId])

function cell(decision: SchedulingDecision, candidate: DecisionCandidate, key: SelectionCriterion) {
  return formatNumber(criterionValue(key, decision, candidate))
}
</script>

<template>
  <section class="flex min-w-0 flex-col gap-2">
    <div class="flex items-center justify-between gap-2">
      <h2 class="flex items-center gap-2 text-base font-medium">
        <CircleQuestionMark class="text-primary size-4" aria-hidden="true" />
        {{ t('decision.title') }}
      </h2>
      <span v-if="props.decision" class="text-muted-foreground text-xs tabular-nums">
        {{ t('decision.atTime', { time: props.decision.time }) }}
      </span>
    </div>

    <p v-if="!props.decision" class="text-muted-foreground text-sm">
      {{ t('decision.empty') }}
    </p>

    <template v-else>
      <p class="text-sm leading-relaxed">
        {{ reasonText(props.algorithmId, props.decision) }}
      </p>

      <div
        v-if="props.decision.candidates.length > 1"
        class="border-primary/30 min-w-0 overflow-hidden rounded-xl border"
      >
        <Table :aria-label="t('decision.candidates')">
          <TableHeader>
            <TableRow class="hover:bg-transparent">
              <TableHead class="h-9 pl-3 text-xs">{{ t('decision.columns.process') }}</TableHead>
              <TableHead v-for="key in columns" :key="key" class="h-9 text-right text-xs">
                {{ t(`decision.columns.${key}`) }}
              </TableHead>
              <TableHead class="h-9 w-24">
                <span class="sr-only">{{ t('decision.chosen') }}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="candidate in props.decision.candidates"
              :key="candidate.id"
              :class="candidate.id === props.decision.chosenId ? 'bg-primary/5' : ''"
            >
              <TableCell class="pl-3"><ProcessBadge :label="candidate.label" /></TableCell>
              <TableCell
                v-for="key in columns"
                :key="key"
                class="text-right font-mono tabular-nums"
                :class="key === SELECTION_CRITERIA[props.algorithmId] ? 'font-semibold' : ''"
              >
                {{ cell(props.decision, candidate, key) }}
              </TableCell>
              <TableCell class="text-primary text-xs font-medium">
                <span
                  v-if="candidate.id === props.decision.chosenId"
                  class="flex items-center justify-end gap-1 pr-1"
                >
                  <Check class="size-3.5" aria-hidden="true" />
                  {{ t('decision.chosen') }}
                </span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </template>
  </section>
</template>
