<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import logoUrl from '@/assets/logo.svg'
import { cn } from '@/utils/cn'

withDefaults(
  defineProps<{
    size?: 'sm' | 'md'
    showTagline?: boolean
    class?: string
  }>(),
  {
    size: 'md',
    showTagline: true,
  },
)

const { t } = useI18n()
</script>

<template>
  <div :class="cn('flex min-w-0 items-center gap-3', $props.class)">
    <img
      :src="logoUrl"
      alt="ProcessQueue Scheduler Icon"
      aria-hidden="true"
      :class="cn('shrink-0 object-contain', size === 'sm' ? 'size-8' : 'size-10')"
    />

    <div class="flex min-w-0 flex-col">
      <p
        :class="
          cn(
            'text-foreground truncate font-semibold tracking-tight',
            size === 'sm' ? 'text-sm' : 'text-base',
          )
        "
      >
        {{ t('app.name') }}
      </p>
      <p v-if="showTagline" class="text-muted-foreground truncate text-xs">
        {{ t('app.tagline') }}
      </p>
    </div>
  </div>
</template>
