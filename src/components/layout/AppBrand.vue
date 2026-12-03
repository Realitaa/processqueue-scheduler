<script setup lang="ts">
import { Cpu } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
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
    <span
      aria-hidden="true"
      :class="
        cn(
          'bg-primary text-primary-foreground flex shrink-0 items-center justify-center rounded-xl',
          size === 'sm' ? 'size-8' : 'size-10',
        )
      "
    >
      <Cpu :class="size === 'sm' ? 'size-4' : 'size-5'" />
    </span>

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
