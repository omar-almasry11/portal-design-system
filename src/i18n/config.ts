/**
 * The two locales every member-facing string ships in.
 *
 * The locale lives in the `NEXT_LOCALE` cookie, never the URL: every portal page is behind login
 * and rendered per request, so a `/fr` prefix would restructure every route for no caching or
 * sharing benefit.
 */
export const locales = ['en', 'fr'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

/**
 * The BCP 47 tag to hand `Intl` for each locale. The portal's French is Canadian French, so
 * dates and times follow fr-CA conventions ("13 h 30", not France's "13:30"). English stays
 * neutral because members are in both Canada and the US.
 */
export const intlLocales: Record<Locale, string> = { en: 'en', fr: 'fr-CA' }

/** Each language named in itself, as a language switcher shows it. */
export const localeNames: Record<Locale, string> = { en: 'English', fr: 'Français' }

/** next-intl's default cookie name, so its own locale switching writes the same cookie. */
export const LOCALE_COOKIE = 'NEXT_LOCALE'

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale)
}
