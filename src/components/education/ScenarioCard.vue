<script setup lang="ts">
import type { ScenarioMessage } from '@/types/simulation'
import { BookOpen, CornerUpRight, Pause, RouteArrowRight } from '@lucide/vue'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { segmentColor, segmentTextColor } from '@/lib/gantt'

export interface ScenarioListItem {
  /** 0-based index into the chart steps (= target stepIndex after jump). */
  index: number
  message: ScenarioMessage | null
  /** Display label, e.g. `P1`, `IDLE`; null when no process. */
  label: string | null
}

const props = defineProps<{
  scenario: string
  /** Live playback beat. Overrides the generic algorithm scenario while set. */
  scenarioMessage?: ScenarioMessage | null
  /**
   * Ordered scenario beats for the current chart. Jump targets are
   * `item.index + 1` because the manager counts completed steps.
   */
  items?: ScenarioListItem[]
  /** Current completed-step count (0 … steps.length). */
  stepIndex?: number
  /** Total chart steps. */
  totalSteps?: number
  /** True while playback is animating; jump buttons stay disabled. */
  isBusy?: boolean
}>()

const emit = defineEmits<{
  (event: 'seek', index: number): void
}>()

const { t } = useI18n()

const open = ref(false)

const liveText = computed(() =>
  props.scenarioMessage
    ? t(`playground.scenario.${props.scenarioMessage.key}`, props.scenarioMessage.params ?? {})
    : null,
)

function messageText(message: ScenarioMessage | null): string {
  return message ? t(`playground.scenario.${message.key}`, message.params ?? {}) : props.scenario
}

function stepLabel(item: ScenarioListItem): string {
  const label = item.label ?? item.message?.params?.label
  return typeof label === 'string' && label ? label : t('playground.idle')
}

function badgeStyle(label: string | null) {
  if (!label) return undefined
  return { backgroundColor: segmentColor(label), color: segmentTextColor(label) }
}

const currentStepNumber = computed(() => Math.min(props.stepIndex ?? 0, props.totalSteps ?? 0))
const hasSteps = computed(() => (props.totalSteps ?? 0) > 0)
const activeLabel = computed(() => {
  const label = props.scenarioMessage?.params?.label
  return typeof label === 'string' && label ? label : null
})

function jumpTo(item: ScenarioListItem) {
  open.value = false
  emit('seek', item.index + 1)
}
</script>

<template>
  <section class="flex flex-col gap-2">
    <h2 class="flex items-center gap-2 text-base font-medium">
      <BookOpen class="text-primary size-4" aria-hidden="true" />
      {{ t('educational.scenarioTitle') }}
    </h2>

    <Card size="sm" class="bg-primary/5 ring-primary/30 gap-0 py-0">
      <CardContent class="px-4 py-3">
        <div class="flex flex-col gap-2.5">
          <div class="flex items-center gap-3 sm:gap-4">
            <Dialog v-model:open="open">
              <DialogTrigger as-child>
                <Button
                  variant="outline"
                  size="icon"
                  class="border-primary/40 bg-primary/5 hover:bg-primary/10 shrink-0"
                  :disabled="!hasSteps"
                  :aria-label="t('educational.scenarioOpenList')"
                >
                  <RouteArrowRight class="text-primary" />
                </Button>
              </DialogTrigger>
              <DialogContent
                class="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden sm:max-w-lg"
              >
                <DialogHeader class="shrink-0">
                  <DialogTitle>{{ t('educational.scenarioListTitle') }}</DialogTitle>
                  <DialogDescription>
                    {{ t('educational.scenarioListDescription') }}
                  </DialogDescription>
                </DialogHeader>

                <ScrollArea
                  type="glimpse"
                  class="min-h-0 flex-1 **:data-[slot=scroll-area-viewport]:max-h-[calc(100dvh-12rem)]"
                >
                  <ol class="flex flex-col gap-1 pr-3">
                    <li v-for="item in props.items ?? []" :key="item.index">
                      <div
                        class="flex items-center gap-2 rounded-xl border px-3 py-2"
                        :class="
                          item.index + 1 === currentStepNumber
                            ? 'border-primary/50 bg-primary/10'
                            : 'border-primary/20 bg-transparent'
                        "
                      >
                        <Badge
                          v-if="stepLabel(item) !== t('playground.idle')"
                          class="h-5 shrink-0 border-transparent px-2 font-mono text-base"
                          :style="badgeStyle(stepLabel(item))"
                        >
                          {{ stepLabel(item) }}
                        </Badge>
                        <span class="min-w-0 flex-1 truncate text-sm">
                          {{ messageText(item.message) }}
                        </span>
                        <span
                          v-if="item.index + 1 === currentStepNumber"
                          class="text-muted-foreground shrink-0 text-xs"
                        >
                          {{ t('educational.scenarioCurrent') }}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          class="shrink-0"
                          :disabled="props.isBusy"
                          :aria-label="t('educational.scenarioJump', { step: item.index + 1 })"
                          :title="t('educational.scenarioJump', { step: item.index + 1 })"
                          @click="jumpTo(item)"
                        >
                          <CornerUpRight class="text-primary" />
                        </Button>
                      </div>
                    </li>
                  </ol>
                </ScrollArea>
              </DialogContent>
            </Dialog>

            <Badge
              v-if="activeLabel"
              class="h-7 shrink-0 border-transparent px-3 font-mono text-base"
              :style="badgeStyle(activeLabel)"
            >
              {{ activeLabel }}
            </Badge>

            <span
              v-if="hasSteps"
              class="text-muted-foreground ml-auto shrink-0 font-mono text-xs whitespace-nowrap tabular-nums sm:hidden"
              aria-hidden="true"
            >
              {{ currentStepNumber }}/{{ props.totalSteps }}
            </span>
            <span
              v-if="hasSteps"
              class="text-muted-foreground ml-auto hidden shrink-0 font-mono text-sm whitespace-nowrap tabular-nums sm:block"
            >
              {{
                t('educational.scenarioStepOf', {
                  current: currentStepNumber,
                  total: props.totalSteps,
                })
              }}
            </span>
            <span v-if="hasSteps" class="sr-only sm:hidden">
              {{
                t('educational.scenarioStepOf', {
                  current: currentStepNumber,
                  total: props.totalSteps,
                })
              }}
            </span>
          </div>

          <p
            class="text-foreground min-w-0 text-base leading-relaxed sm:text-lg"
            aria-live="polite"
          >
            {{ liveText ?? scenario }}
          </p>
        </div>
      </CardContent>
    </Card>

    <p v-if="props.isBusy" class="text-muted-foreground flex items-center gap-1.5 text-xs">
      <Pause class="size-3.5" aria-hidden="true" />
      <span class="sr-only">{{ t('playground.states.running') }}</span>
    </p>
  </section>
</template>
