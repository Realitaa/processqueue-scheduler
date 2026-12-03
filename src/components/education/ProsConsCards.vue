<script setup lang="ts">
import { Check, X } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

defineProps<{
  advantages: string[]
  disadvantages: string[]
}>()

const { t } = useI18n()
</script>

<template>
  <div class="grid gap-3 sm:grid-cols-2">
    <Card size="sm" class="bg-success-soft ring-success/25 gap-2 py-0">
      <CardHeader class="px-4 pt-3">
        <CardTitle class="text-success flex items-center gap-2 text-sm">
          <Check class="size-4" aria-hidden="true" />
          {{ t('educational.prosTitle') }}
        </CardTitle>
      </CardHeader>
      <CardContent class="px-4 pb-3">
        <ul class="flex flex-col gap-1.5">
          <li
            v-for="item in advantages"
            :key="item"
            class="text-foreground/80 flex gap-2 text-sm leading-snug"
          >
            <span class="bg-success/60 mt-1.5 size-1.5 shrink-0 rounded-full" aria-hidden="true" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </CardContent>
    </Card>

    <Card size="sm" class="bg-destructive-soft ring-destructive/20 gap-2 py-0">
      <CardHeader class="px-4 pt-3">
        <CardTitle class="text-destructive flex items-center gap-2 text-sm">
          <X class="size-4" aria-hidden="true" />
          {{ t('educational.consTitle') }}
        </CardTitle>
      </CardHeader>
      <CardContent class="px-4 pb-3">
        <ul class="flex flex-col gap-1.5">
          <li
            v-for="item in disadvantages"
            :key="item"
            class="text-foreground/80 flex gap-2 text-sm leading-snug"
          >
            <span
              class="bg-destructive/60 mt-1.5 size-1.5 shrink-0 rounded-full"
              aria-hidden="true"
            />
            <span>{{ item }}</span>
          </li>
        </ul>
      </CardContent>
    </Card>
  </div>
</template>
