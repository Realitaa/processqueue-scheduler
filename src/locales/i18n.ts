import { createI18n } from 'vue-i18n'
import en from './en'
import id from './id'
import { DEFAULT_LOCALE, resolveLocale, SUPPORTED_LOCALES } from '.'

export function detectInitialLocale() {
  if (typeof navigator === 'undefined') {
    return DEFAULT_LOCALE
  }

  const candidates = navigator.languages?.length ? navigator.languages : [navigator.language]

  for (const candidate of candidates) {
    const resolved = resolveLocale(candidate)
    if (SUPPORTED_LOCALES.includes(resolved)) {
      return resolved
    }
  }

  return DEFAULT_LOCALE
}

export const i18n = createI18n({
  legacy: false,
  locale: detectInitialLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages: {
    en,
    id,
  },
})
