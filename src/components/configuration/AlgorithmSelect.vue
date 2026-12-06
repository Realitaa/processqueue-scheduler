<script setup lang="ts">
import type { AlgorithmId } from '@/types/scheduler'
import { Check, ChevronsUpDown } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { computed, ref } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ALGORITHM_GROUPS, getAlgorithm } from '@/data/algorithmMetadata'
import { cn } from '@/utils/cn'

const props = defineProps<{
  modelValue: AlgorithmId
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', value: AlgorithmId): void
}>()

const { t } = useI18n()
const open = ref(false)

const selected = computed(() => getAlgorithm(props.modelValue))

const groups = computed(() =>
  ALGORITHM_GROUPS.map((group) => ({
    ...group,
    title: t(`algorithms.groups.${group.id}`),
  })),
)

function select(id: AlgorithmId) {
  emit('update:modelValue', id)
  open.value = false
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        role="combobox"
        :aria-expanded="open"
        class="border-primary/30 bg-primary/3 hover:bg-primary/8 h-auto w-full justify-between px-3 py-2 text-left"
      >
        <span class="flex min-w-0 flex-col">
          <span class="truncate text-sm font-medium">{{ selected.shortName }}</span>
          <span class="text-muted-foreground truncate text-xs">{{ selected.name }}</span>
        </span>
        <ChevronsUpDown class="text-muted-foreground" />
      </Button>
    </PopoverTrigger>

    <PopoverContent class="w-(--reka-popover-trigger-width) min-w-64 p-0" align="start">
      <Command>
        <CommandInput :placeholder="t('sidebar.algorithmSearchPlaceholder')" />
        <CommandList>
          <CommandEmpty>{{ t('sidebar.algorithmEmpty') }}</CommandEmpty>
          <CommandGroup v-for="group in groups" :key="group.id" :heading="group.title">
            <CommandItem
              v-for="algorithm in group.algorithms"
              :key="algorithm.id"
              :value="`${algorithm.name} ${algorithm.shortName}`"
              @select="select(algorithm.id)"
            >
              <Check
                :class="cn('size-4', algorithm.id === modelValue ? 'opacity-100' : 'opacity-0')"
              />
              <span class="flex min-w-0 flex-col">
                <span class="truncate">{{ algorithm.name }}</span>
                <span class="text-muted-foreground text-xs">{{ algorithm.shortName }}</span>
              </span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
</template>
