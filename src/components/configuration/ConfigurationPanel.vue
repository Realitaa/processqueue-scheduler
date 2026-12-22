<script setup lang="ts">
import type { AlgorithmId, InputMode, ProcessRow } from '@/types/scheduler'
import { useI18n } from 'vue-i18n'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import AlgorithmParameters from './AlgorithmParameters.vue'
import AlgorithmSelect from './AlgorithmSelect.vue'
import ProcessTable from './ProcessTable.vue'
import QuickInputPanel from './QuickInputPanel.vue'
import { getAlgorithm } from '@/data/algorithmMetadata'

const props = defineProps<{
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
}>()

const { t } = useI18n()

const algorithm = () => getAlgorithm(props.algorithmId)
</script>

<template>
  <div class="flex flex-col gap-6">
    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">
        {{ t('sidebar.configurationTitle') }}
      </h2>
      <p class="text-muted-foreground text-xs">
        {{ t('sidebar.configurationDescription') }}
      </p>
    </section>

    <section class="flex flex-col gap-2">
      <label class="text-sm font-medium" for="algorithm-select">
        {{ t('sidebar.algorithmLabel') }}
      </label>
      <AlgorithmSelect
        id="algorithm-select"
        :model-value="props.algorithmId"
        @update:model-value="emit('update:algorithmId', $event)"
      />
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-medium">
        {{ t('sidebar.inputModeLabel') }}
      </h2>

      <Tabs
        :model-value="props.inputMode"
        @update:model-value="emit('update:inputMode', $event as InputMode)"
      >
        <TabsList class="w-full">
          <TabsTrigger value="quick">
            {{ t('sidebar.quickInput') }}
          </TabsTrigger>
          <TabsTrigger value="interactive">
            {{ t('sidebar.interactiveInput') }}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quick" class="pt-3">
          <QuickInputPanel
            :count="props.processCount"
            :can-increase="props.canAddProcess"
            :can-decrease="props.canRemoveProcess"
            @update:count="emit('update:processCount', $event)"
            @randomize="emit('randomizeProcesses')"
          />
        </TabsContent>

        <TabsContent value="interactive" class="pt-3">
          <ProcessTable
            :processes="props.processes"
            :show-priority="algorithm().requiresPriority"
            :algorithm-name="algorithm().name"
            :can-add="props.canAddProcess"
            :can-remove="props.canRemoveProcess"
            @add="emit('addProcess')"
            @remove="emit('removeProcess', $event)"
            @update="(id, patch) => emit('updateProcess', id, patch)"
            @import="emit('importProcesses', $event)"
          />
        </TabsContent>
      </Tabs>
    </section>

    <section class="flex flex-col gap-3">
      <div class="flex flex-col gap-1">
        <h2 class="text-sm font-medium">
          {{ t('sidebar.parametersTitle') }}
        </h2>
        <p class="text-muted-foreground text-xs">
          {{ t('sidebar.parametersDescription') }}
        </p>
      </div>

      <AlgorithmParameters
        :algorithm="algorithm()"
        :time-quantum="props.timeQuantum"
        @update:time-quantum="emit('update:timeQuantum', $event)"
      />
    </section>
  </div>
</template>
