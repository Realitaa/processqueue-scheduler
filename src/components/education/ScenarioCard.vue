<script setup lang="ts">
import { BookOpen } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Card, CardContent } from '@/components/ui/card'

defineProps<{
  scenario: string
}>()

const { t } = useI18n()
</script>

<template>
  <section class="flex flex-col gap-2">
    <h2 class="flex items-center gap-2 text-base font-medium">
      <BookOpen class="text-muted-foreground size-4" aria-hidden="true" />
      {{ t('educational.scenarioTitle') }}
    </h2>

    <Card size="sm" class="bg-muted/40 gap-0 py-0">
      <CardContent class="px-4 py-3">
        <p class="text-muted-foreground text-sm leading-relaxed">
          {{ scenario }}
        </p>
      </CardContent>
    </Card>
  </section>
</template>
