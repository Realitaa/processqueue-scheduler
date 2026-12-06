<script setup lang="ts">
import { Settings } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { Button } from '@/components/ui/button'
import AppBrand from '@/components/layout/AppBrand.vue'

const emit = defineEmits<{
  (event: 'openSettings'): void
}>()

const { t } = useI18n()
</script>

<template>
  <header
    data-slot="mobile-header"
    class="bg-background/95 supports-backdrop-filter:backdrop-blur border-primary/25 sticky top-0 z-30 flex items-center justify-between gap-3 border-b px-4 py-2"
  >
    <AppBrand size="sm" />
    <Button
      variant="ghost"
      size="icon-sm"
      :aria-label="t('header.settingsLabel')"
      @click="emit('openSettings')"
    >
      <Settings class="text-primary" />
    </Button>
  </header>
</template>
