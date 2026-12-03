<script setup lang="ts">
import { Lightbulb } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

defineProps<{
  explanation: string
}>()

const { t } = useI18n()
</script>

<template>
  <section class="flex flex-col gap-2">
    <h2 class="flex items-center gap-2 text-base font-medium">
      <Lightbulb class="text-muted-foreground size-4" aria-hidden="true" />
      {{ t('educational.explanationTitle') }}
    </h2>

    <p class="text-muted-foreground text-sm leading-relaxed">
      {{ explanation }}
    </p>
  </section>
</template>
