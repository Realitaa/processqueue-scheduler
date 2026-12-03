<script setup lang="ts">
import type { LocaleCode } from '@/locales'
import { Languages, Database, Info, RotateCcw } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { APP_VERSION } from '@/data/app'
import { SUPPORTED_LOCALES } from '@/locales'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (event: 'update:open', value: boolean): void
  (event: 'reset'): void
}>()

const { t, locale } = useI18n()

const localeLabels: Record<LocaleCode, string> = {
  en: 'settings.english',
  id: 'settings.indonesian',
}

const activeLocale = computed(() => locale.value as LocaleCode)

function setLocale(value: unknown) {
  if (typeof value !== 'string' || !value) {
    return
  }

  if (SUPPORTED_LOCALES.includes(value as LocaleCode)) {
    locale.value = value
  }
}

function handleOpenChange(value: boolean) {
  emit('update:open', value)
}

function confirmReset() {
  emit('reset')
  emit('update:open', false)
}
</script>

<template>
  <Dialog :open="props.open" @update:open="handleOpenChange">
    <DialogContent class="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{{ t('settings.title') }}</DialogTitle>
        <DialogDescription>{{ t('settings.description') }}</DialogDescription>
      </DialogHeader>

      <div class="flex flex-col gap-5">
        <section class="flex flex-col gap-3">
          <div class="flex items-start gap-2">
            <Languages class="text-muted-foreground mt-0.5 size-4" aria-hidden="true" />
            <div class="flex flex-col gap-0.5">
              <h3 class="text-sm font-medium">
                {{ t('settings.languageTitle') }}
              </h3>
              <p class="text-muted-foreground text-xs">
                {{ t('settings.languageDescription') }}
              </p>
            </div>
          </div>

          <ToggleGroup
            type="single"
            variant="outline"
            :model-value="activeLocale"
            class="w-full"
            :aria-label="t('settings.languageTitle')"
            @update:model-value="setLocale"
          >
            <ToggleGroupItem
              v-for="code in SUPPORTED_LOCALES"
              :key="code"
              :value="code"
              class="flex-1"
            >
              {{ t(localeLabels[code]) }}
            </ToggleGroupItem>
          </ToggleGroup>
        </section>

        <Separator />

        <section class="flex flex-col gap-3">
          <div class="flex items-start gap-2">
            <Database class="text-muted-foreground mt-0.5 size-4" aria-hidden="true" />
            <div class="flex flex-col gap-0.5">
              <h3 class="text-sm font-medium">
                {{ t('settings.dataTitle') }}
              </h3>
              <p class="text-muted-foreground text-xs">
                {{ t('settings.dataDescription') }}
              </p>
            </div>
          </div>

          <AlertDialog>
            <AlertDialogTrigger as-child>
              <Button variant="destructive" size="sm" class="w-fit">
                <RotateCcw data-icon="inline-start" />
                {{ t('settings.resetAction') }}
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{{ t('settings.resetTitle') }}</AlertDialogTitle>
                <AlertDialogDescription>
                  {{ t('settings.resetDescription') }}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{{ t('common.cancel') }}</AlertDialogCancel>
                <AlertDialogAction variant="destructive" @click="confirmReset">
                  {{ t('settings.resetConfirm') }}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>

        <Separator />

        <section class="flex flex-col gap-2">
          <div class="flex items-start gap-2">
            <Info class="text-muted-foreground mt-0.5 size-4" aria-hidden="true" />
            <div class="flex flex-col gap-1">
              <h3 class="text-sm font-medium">
                {{ t('settings.aboutTitle') }}
              </h3>
              <p class="text-muted-foreground text-xs leading-relaxed">
                {{ t('settings.aboutDescription') }}
              </p>
              <p class="text-muted-foreground font-mono text-xs">
                {{ t('settings.version', { version: APP_VERSION }) }}
              </p>
            </div>
          </div>
        </section>
      </div>
    </DialogContent>
  </Dialog>
</template>
