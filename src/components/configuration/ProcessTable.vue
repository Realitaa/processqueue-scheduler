<script setup lang="ts">
import type { ProcessRow } from '@/types/scheduler'
import {
  Check,
  ChevronDown,
  CircleAlert,
  ClipboardPaste,
  Copy,
  Download,
  FileUp,
  Plus,
  Trash2,
  TriangleAlert,
} from '@lucide/vue'
import { useClipboard, useTimeoutFn } from '@vueuse/core'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PROCESS_COUNT_MAX, PROCESS_COUNT_MIN } from '@/data/mockData'
import {
  exampleCsv,
  expectedColumns,
  parseProcessCsv,
  toProcessRows,
  type ImportError,
} from '@/services/processImport'

const props = defineProps<{
  processes: ProcessRow[]
  showPriority: boolean
  canAdd: boolean
  canRemove: boolean
  algorithmName: string
}>()

const emit = defineEmits<{
  (event: 'add'): void
  (event: 'remove', id: string): void
  (event: 'update', id: string, patch: Partial<Omit<ProcessRow, 'id' | 'label'>>): void
  (event: 'import', rows: ProcessRow[]): void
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

const importOpen = ref(false)
const importText = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

const { copy: copyToClipboard, copied } = useClipboard({ legacy: true })

type ImportAlert = { kind: 'warning' } | { kind: 'error'; error: ImportError } | null
const importAlert = ref<ImportAlert>(null)
const { start: startAlertTimer, stop: stopAlertTimer } = useTimeoutFn(() => {
  importAlert.value = null
}, 5000)

function showAlert(alert: Exclude<ImportAlert, null>) {
  importAlert.value = alert
  stopAlertTimer()
  startAlertTimer()
}

const promptText = computed(() =>
  t(
    props.showPriority
      ? 'interactiveInput.importPromptWithPriority'
      : 'interactiveInput.importPromptWithoutPriority',
    { algorithm: props.algorithmName, example: exampleCsv(props.showPriority) },
  ),
)

function importErrorMessage(error: ImportError): string {
  switch (error.code) {
    case 'empty':
      return t('interactiveInput.importErrorEmpty')
    case 'missingHeader':
      return t('interactiveInput.importErrorMissingHeader', {
        expected: error.expected?.join(', '),
      })
    case 'wrongColumns':
      return t('interactiveInput.importErrorWrongColumns', {
        found: error.found?.join(', '),
        expected: error.expected?.join(', '),
      })
    case 'invalidRow':
      return t('interactiveInput.importErrorInvalidRow', { line: error.line })
    case 'tooFewRows':
      return t('interactiveInput.importErrorTooFewRows', {
        count: error.count,
        min: PROCESS_COUNT_MIN,
      })
  }
}

function applyImport(text: string): boolean {
  const result = parseProcessCsv(text, props.showPriority)
  if (!result.ok) {
    showAlert({ kind: 'error', error: result.error })
    return false
  }
  emit('import', toProcessRows(result.rows))
  if (result.truncated) {
    showAlert({ kind: 'warning' })
  } else {
    importAlert.value = null
    stopAlertTimer()
  }
  return true
}

function submitImport() {
  if (applyImport(importText.value)) {
    importOpen.value = false
    importText.value = ''
  }
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  applyImport(await file.text())
  input.value = ''
}

function downloadTemplate() {
  const content = `${expectedColumns(props.showPriority).join(',')}\n`
  const blob = new Blob([content], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'processqueue-template.csv'
  link.click()
  URL.revokeObjectURL(url)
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

    <div class="flex flex-col gap-2">
      <div class="flex items-stretch gap-2">
        <Button
          variant="outline"
          size="sm"
          class="border-primary/40 bg-primary/5 hover:bg-primary/10 flex-1"
          :disabled="!props.canAdd"
          @click="emit('add')"
        >
          <Plus data-icon="inline-start" />
          {{ t('interactiveInput.addProcess') }}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button
              variant="outline"
              size="sm"
              class="border-primary/40 bg-primary/5 hover:bg-primary/10 flex-1"
            >
              <FileUp data-icon="inline-start" />
              {{ t('interactiveInput.importProcesses') }}
              <ChevronDown data-icon="inline-end" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="min-w-48">
            <DropdownMenuLabel>{{ t('interactiveInput.importSectionTemplate') }}</DropdownMenuLabel>
            <DropdownMenuItem @select="downloadTemplate">
              <Download />
              {{ t('interactiveInput.downloadTemplate') }}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>{{ t('interactiveInput.importSectionImport') }}</DropdownMenuLabel>
            <DropdownMenuItem @select="fileInput?.click()">
              <FileUp />
              {{ t('interactiveInput.importFromFile') }}
            </DropdownMenuItem>
            <DropdownMenuItem @select="importOpen = true">
              <ClipboardPaste />
              {{ t('interactiveInput.importFromText') }}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p class="text-muted-foreground text-xs">
        {{
          props.canAdd
            ? t('quickInput.rangeHint', { min: PROCESS_COUNT_MIN, max: PROCESS_COUNT_MAX })
            : t('interactiveInput.limitReached', { max: PROCESS_COUNT_MAX })
        }}
      </p>

      <Alert
        v-if="importAlert?.kind === 'warning'"
        class="border-primary/50 bg-primary/10 [&>svg]:text-primary"
      >
        <TriangleAlert />
        <AlertTitle>{{
          t('interactiveInput.importWarningTruncated', { max: PROCESS_COUNT_MAX })
        }}</AlertTitle>
      </Alert>

      <Alert v-if="importAlert?.kind === 'error'" variant="destructive">
        <CircleAlert />
        <AlertTitle>{{ importErrorMessage(importAlert.error) }}</AlertTitle>
        <AlertDescription>{{ t('interactiveInput.importErrorKept') }}</AlertDescription>
      </Alert>
    </div>

    <input
      ref="fileInput"
      type="file"
      accept=".csv,text/csv"
      class="hidden"
      :aria-label="t('interactiveInput.importFromFile')"
      @change="onFileSelected"
    />

    <Dialog v-model:open="importOpen">
      <DialogContent class="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ t('interactiveInput.importDialogTitle') }}</DialogTitle>
          <DialogDescription>
            {{ t('interactiveInput.importDialogDescription', { max: PROCESS_COUNT_MAX }) }}
          </DialogDescription>
        </DialogHeader>

        <div class="flex flex-col gap-4">
          <Textarea
            v-model="importText"
            rows="12"
            class="h-60 [field-sizing:fixed] font-mono text-xs"
            :placeholder="exampleCsv(props.showPriority)"
            :aria-label="t('interactiveInput.importDialogTitle')"
            :aria-invalid="importAlert?.kind === 'error'"
          />

          <div class="bg-muted/40 flex flex-col gap-2 rounded-xl border p-3">
            <p class="text-sm font-medium">{{ t('interactiveInput.importTipsTitle') }}</p>
            <p class="text-muted-foreground text-xs leading-snug">
              {{ t('interactiveInput.importTipsBody') }}
            </p>
            <ScrollArea class="bg-background max-h-40 rounded-lg border">
              <pre class="p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">{{
                promptText
              }}</pre>
            </ScrollArea>
            <Button
              variant="outline"
              size="sm"
              class="border-primary/40 bg-primary/5 hover:bg-primary/10 self-start"
              @click="copyToClipboard(promptText)"
            >
              <Check v-if="copied" data-icon="inline-start" />
              <Copy v-else data-icon="inline-start" />
              {{ copied ? t('interactiveInput.copied') : t('interactiveInput.copyPrompt') }}
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="importOpen = false">
            {{ t('common.cancel') }}
          </Button>
          <Button @click="submitImport">
            {{ t('interactiveInput.importAction') }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
