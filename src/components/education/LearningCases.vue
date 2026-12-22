<script setup lang="ts">
import type { LearningCaseId } from '@/data/learningCases'
import { FlaskConical } from '@lucide/vue'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LEARNING_CASES } from '@/data/learningCases'

const props = defineProps<{
  activeCaseId: LearningCaseId | null
  /** Ask before replacing processes the learner entered by hand. */
  confirmReplace: boolean
}>()

const emit = defineEmits<{
  (event: 'load', id: LearningCaseId): void
}>()

const { t } = useI18n()

const confirmOpen = ref(false)
// Kept when the dialog closes: it closes before the action's click handler runs.
const pendingId = ref<LearningCaseId | null>(null)

function select(id: LearningCaseId) {
  if (!props.confirmReplace) {
    emit('load', id)
    return
  }
  pendingId.value = id
  confirmOpen.value = true
}

function confirm() {
  if (pendingId.value) emit('load', pendingId.value)
}
</script>

<template>
  <section class="flex flex-col gap-3">
    <div class="flex flex-col gap-1">
      <h2 class="flex items-center gap-2 text-base font-medium">
        <FlaskConical class="text-primary size-4" aria-hidden="true" />
        {{ t('cases.title') }}
      </h2>
      <p class="text-muted-foreground text-sm">{{ t('cases.description') }}</p>
    </div>

    <div class="flex flex-wrap gap-2">
      <Button
        v-for="item in LEARNING_CASES"
        :key="item.id"
        size="sm"
        :variant="item.id === props.activeCaseId ? 'default' : 'outline'"
        :aria-pressed="item.id === props.activeCaseId"
        @click="select(item.id)"
      >
        {{ t(`cases.items.${item.id}.title`) }}
      </Button>
    </div>

    <Card v-if="props.activeCaseId" size="sm" class="bg-primary/5 ring-primary/30">
      <CardContent class="flex flex-col gap-3 text-sm leading-relaxed" aria-live="polite">
        <div>
          <h3 class="font-medium">{{ t('cases.observe') }}</h3>
          <p>{{ t(`cases.items.${props.activeCaseId}.observe`) }}</p>
        </div>
        <div>
          <h3 class="font-medium">{{ t('cases.reflect') }}</h3>
          <p>{{ t(`cases.items.${props.activeCaseId}.reflect`) }}</p>
        </div>
      </CardContent>
    </Card>

    <AlertDialog v-model:open="confirmOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{{ t('cases.confirmTitle') }}</AlertDialogTitle>
          <AlertDialogDescription>{{ t('cases.confirmDescription') }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{{ t('common.cancel') }}</AlertDialogCancel>
          <AlertDialogAction @click="confirm">{{ t('cases.confirmAction') }}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>
</template>
