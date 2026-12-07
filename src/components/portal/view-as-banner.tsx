'use client'

import { Eye } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'

import { intlLocales, isLocale } from '@/i18n/config'

export type ViewAsBannerProps = {
  /** The viewed user's first and last name. */
  name: string
  /** The viewed user's company, "Name (account number)", when they have one. */
  company?: string
  /** When the session ends, as the server sends it for the current user (ISO 8601). */
  expiresAt: string
}

/** `setTimeout` takes a signed 32-bit delay; a longer one fires at once. */
const MAX_DELAY_MS = 2_147_483_647

/** After the end time, how long to wait before asking again, and how many times. */
export const RETRY_DELAY_MS = 5_000
export const MAX_RETRIES = 3

/**
 * Shown on every portal page while a staff member is in a "View as user" session: the
 * portal then shows the viewed user's pages and menu, read-only, and the server records every page
 * opened. The session is started and stopped in an admin tool; there is no stop button here.
 *
 * When the session ends at `expiresAt` the page refreshes, so the shell goes back to the staff
 * member's own view without a click. The end time is shown in the browser's time zone, so it is
 * formatted only after mount.
 */
export function ViewAsBanner({ name, company, expiresAt }: ViewAsBannerProps) {
  const t = useTranslations('ViewAs')
  const locale = useLocale()
  const router = useRouter()
  const time = useSyncExternalStore(
    subscribeToNothing,
    () => formatTime(expiresAt, locale),
    () => null,
  )

  useEffect(() => {
    const remaining = Date.parse(expiresAt) - Date.now()
    if (Number.isNaN(remaining)) return
    let retries = 0
    let timer: ReturnType<typeof setTimeout>
    const refresh = () => {
      router.refresh()
      // Still here after the refresh: the server still reports the session, most likely because
      // this browser's clock is ahead of the server's. Ask again a little later, a few times; a
      // refresh that ends the session unmounts the banner, which clears the timer.
      if (retries < MAX_RETRIES) {
        retries += 1
        timer = setTimeout(refresh, RETRY_DELAY_MS)
      }
    }
    timer = setTimeout(refresh, Math.min(Math.max(remaining, 0), MAX_DELAY_MS))
    return () => clearTimeout(timer)
  }, [expiresAt, router])

  return (
    <div
      role="status"
      className="bg-destructive-surface text-destructive-strong text-copy-14 px-page-inline gap-x-grid flex flex-wrap items-start gap-y-1 py-2"
    >
      <Eye aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          {t('message', { name, company: company || 'none' })}
          {time && <> {t('until', { time })}</>}
        </p>
        <p>{t('stopHint')}</p>
      </div>
    </div>
  )
}

/** The time of day `iso` falls at, in the browser's zone; null when it is not a date. */
function formatTime(iso: string, locale: string): string | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const tag = isLocale(locale) ? intlLocales[locale] : locale
  return new Intl.DateTimeFormat(tag, { timeStyle: 'short' }).format(date)
}

/** The browser's zone does not change while the page is open, so there is nothing to subscribe to. */
function subscribeToNothing() {
  return () => {}
}
