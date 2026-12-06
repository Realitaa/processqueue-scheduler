<script setup lang="ts">
import type { ScenarioMessage } from '@/types/simulation'
import { BookOpen } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Card, CardContent } from '@/components/ui/card'

const props = defineProps<{
  scenario: string
  /** Live playback beat. Overrides the generic algorithm scenario while set. */
  scenarioMessage?: ScenarioMessage | null
}>()

const { t } = useI18n()

const liveText = computed(() =>
  props.scenarioMessage
    ? t(`playground.scenario.${props.scenarioMessage.key}`, props.scenarioMessage.params ?? {})
    : null,
)
</script>

<template>
  <section class="flex flex-col gap-2">
    <h2 class="flex items-center gap-2 text-base font-medium">
      <BookOpen class="text-primary size-4" aria-hidden="true" />
      {{ t('educational.scenarioTitle') }}
    </h2>

    <Card size="sm" class="bg-primary/5 ring-primary/30 gap-0 py-0">
      <CardContent class="px-4 py-3">
        <p class="text-muted-foreground text-sm leading-relaxed" aria-live="polite">
          {{ liveText ?? scenario }}
        </p>
      </CardContent>
    </Card>
  </section>
</template>
