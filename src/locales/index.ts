export type LocaleCode = 'en' | 'id'

export const SUPPORTED_LOCALES: LocaleCode[] = ['en', 'id']

export const DEFAULT_LOCALE: LocaleCode = 'en'

/** Resolves a browser language tag to a supported locale with English fallback. */
export function resolveLocale(language: string | undefined): LocaleCode {
  if (!language) {
    return DEFAULT_LOCALE
  }

  const normalized = language.toLowerCase()

  if (normalized.startsWith('id') || normalized.startsWith('in')) {
    return 'id'
  }

  return 'en'
}
