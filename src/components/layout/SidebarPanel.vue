<script setup lang="ts">
import { Settings } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import AppBrand from '@/components/layout/AppBrand.vue'
import ConfigurationPanel from '@/components/configuration/ConfigurationPanel.vue'
import type { AlgorithmId, InputMode, ProcessRow } from '@/types/scheduler'

defineProps<{
  algorithmId: AlgorithmId
  inputMode: InputMode
  processCount: number
  processes: ProcessRow[]
  timeQuantum: number
  canAddProcess: boolean
  canRemoveProcess: boolean
}>()

const emit = defineEmits<{
  (event: 'update:algorithmId', value: AlgorithmId): void
  (event: 'update:inputMode', value: InputMode): void
  (event: 'update:processCount', value: number): void
  (event: 'update:timeQuantum', value: number): void
  (event: 'randomizeProcesses'): void
  (event: 'addProcess'): void
  (event: 'removeProcess', id: string): void
  (event: 'updateProcess', id: string, patch: Partial<Omit<ProcessRow, 'id' | 'label'>>): void
  (event: 'importProcesses', rows: ProcessRow[]): void
  (event: 'openSettings'): void
}>()

const { t } = useI18n()
</script>

<template>
  <aside
    data-slot="configuration-sidebar"
    class="bg-sidebar text-sidebar-foreground border-primary/30 flex h-full min-h-0 flex-col border-l"
  >
    <header class="flex shrink-0 items-center justify-between gap-3 px-5 py-4">
      <AppBrand />
      <Button
        variant="ghost"
        size="icon-sm"
        :aria-label="t('header.settingsLabel')"
        @click="emit('openSettings')"
      >
        <Settings class="text-primary" />
      </Button>
    </header>

    <div class="bg-primary/25 h-px shrink-0" role="presentation" />

    <ScrollArea class="min-h-0 flex-1">
      <div class="px-5 py-5">
        <ConfigurationPanel
          :algorithm-id="algorithmId"
          :input-mode="inputMode"
          :process-count="processCount"
          :processes="processes"
          :time-quantum="timeQuantum"
          :can-add-process="canAddProcess"
          :can-remove-process="canRemoveProcess"
          @update:algorithm-id="emit('update:algorithmId', $event)"
          @update:input-mode="emit('update:inputMode', $event)"
          @update:process-count="emit('update:processCount', $event)"
          @update:time-quantum="emit('update:timeQuantum', $event)"
          @randomize-processes="emit('randomizeProcesses')"
          @add-process="emit('addProcess')"
          @remove-process="emit('removeProcess', $event)"
          @update-process="(id, patch) => emit('updateProcess', id, patch)"
          @import-processes="emit('importProcesses', $event)"
        />
      </div>
    </ScrollArea>
  </aside>
</template>
