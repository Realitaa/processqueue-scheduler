<script setup lang="ts">
import type { ProcessRow } from '@/types/scheduler'
import { Plus, Trash2 } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PROCESS_COUNT_MAX, PROCESS_COUNT_MIN } from '@/data/mockData'

const props = defineProps<{
  processes: ProcessRow[]
  showPriority: boolean
  canAdd: boolean
  canRemove: boolean
}>()

const emit = defineEmits<{
  (event: 'add'): void
  (event: 'remove', id: string): void
  (event: 'update', id: string, patch: Partial<Omit<ProcessRow, 'id' | 'label'>>): void
}>()

const { t } = useI18n()

function updateNumber(
  id: string,
  key: 'arrivalTime' | 'burstTime' | 'priority',
  raw: string | number,
) {
  const parsed = Math.round(Number(raw))

  if (Number.isNaN(parsed)) {
    return
  }

  emit('update', id, { [key]: parsed })
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="border-primary/30 overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow class="hover:bg-transparent">
            <TableHead class="h-9 pl-3 text-xs">
              {{ t('interactiveInput.process') }}
            </TableHead>
            <TableHead class="h-9 text-xs">
              {{ t('interactiveInput.arrival') }}
            </TableHead>
            <TableHead class="h-9 text-xs">
              {{ t('interactiveInput.burst') }}
            </TableHead>
            <TableHead v-if="showPriority" class="h-9 text-xs">
              {{ t('interactiveInput.priority') }}
            </TableHead>
            <TableHead class="h-9 w-10 pr-2">
              <span class="sr-only">{{ t('interactiveInput.removeProcess', { label: '' }) }}</span>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          <TableRow v-for="process in props.processes" :key="process.id">
            <TableCell class="py-1.5 pl-3">
              <span class="font-medium">{{ process.label }}</span>
            </TableCell>
            <TableCell class="py-1.5">
              <Input
                :model-value="process.arrivalTime"
                type="number"
                inputmode="numeric"
                min="0"
                class="h-8 w-16 px-2 tabular-nums"
                :aria-label="`${process.label} ${t('interactiveInput.arrival')}`"
                @update:model-value="(value) => updateNumber(process.id, 'arrivalTime', value)"
              />
            </TableCell>
            <TableCell class="py-1.5">
              <Input
                :model-value="process.burstTime"
                type="number"
                inputmode="numeric"
                min="1"
                class="h-8 w-16 px-2 tabular-nums"
                :aria-invalid="process.burstTime <= 0"
                :aria-label="`${process.label} ${t('interactiveInput.burst')}`"
                @update:model-value="(value) => updateNumber(process.id, 'burstTime', value)"
              />
            </TableCell>
            <TableCell v-if="showPriority" class="py-1.5">
              <Input
                :model-value="process.priority"
                type="number"
                inputmode="numeric"
                min="1"
                class="h-8 w-16 px-2 tabular-nums"
                :aria-label="`${process.label} ${t('interactiveInput.priority')}`"
                @update:model-value="(value) => updateNumber(process.id, 'priority', value)"
              />
            </TableCell>
            <TableCell class="py-1.5 pr-2">
              <Button
                variant="ghost"
                size="icon-sm"
                :disabled="!props.canRemove"
                :aria-label="t('interactiveInput.removeProcess', { label: process.label })"
                @click="emit('remove', process.id)"
              >
                <Trash2 />
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2">
      <Button
        variant="outline"
        size="sm"
        class="border-primary/40 bg-primary/5 hover:bg-primary/10"
        :disabled="!props.canAdd"
        @click="emit('add')"
      >
        <Plus data-icon="inline-start" />
        {{ t('interactiveInput.addProcess') }}
      </Button>

      <p class="text-muted-foreground text-xs">
        {{
          props.canAdd
            ? t('quickInput.rangeHint', { min: PROCESS_COUNT_MIN, max: PROCESS_COUNT_MAX })
            : t('interactiveInput.limitReached', { max: PROCESS_COUNT_MAX })
        }}
      </p>
    </div>
  </div>
</template>
