<script setup lang="ts">
import { Target } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

defineProps<{ goals: string[] }>()

const { t } = useI18n()
</script>

<template>
  <section class="flex flex-col gap-2">
    <h2 class="flex items-center gap-2 text-base font-medium">
      <Target class="text-primary size-4" aria-hidden="true" />
      {{ t('goals.title') }}
    </h2>
    <p class="text-muted-foreground text-sm">{{ t('goals.intro') }}</p>
    <ul class="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed">
      <li v-for="goal in goals" :key="goal">{{ goal }}</li>
    </ul>
  </section>
</template>
