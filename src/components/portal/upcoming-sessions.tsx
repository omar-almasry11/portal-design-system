import Link from 'next/link'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { formatMonth, formatSessionDay, shiftMonth } from '@/lib/learning/format'
import type { LearningSession } from '@/lib/learning/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export type UpcomingSessionsProps = {
  /** The month shown, `YYYY-MM`. */
  month: string
  /** That month's sessions, earliest first (already selected server-side). */
  sessions: LearningSession[]
  /** Builds the link to another month; the month lives in the URL, not in client state. */
  monthHref: (month: string) => string
  calendarHref?: string
  className?: string
}

/**
 * A month of upcoming learning sessions grouped by day, for the learning page. The arrows are links to the previous and next month, so a month is
 * deep-linkable and rendered on the server.
 */
export function UpcomingSessions({
  month,
  sessions,
  monthHref,
  calendarHref = '/calendar',
  className,
}: UpcomingSessionsProps) {
  const t = useTranslations('Learning.upcoming')
  const locale = useLocale()

  const days = new Map<string, LearningSession[]>()
  for (const session of sessions) {
    const day = formatSessionDay(session.startsAt, locale)
    days.set(day, [...(days.get(day) ?? []), session])
  }

  return (
    <Card className={cn('gap-section', className)}>
      <CardContent className="flex items-center justify-between gap-2">
        <h2 className="text-heading-20 mb-0">{formatMonth(month, locale)}</h2>
        <div className="flex items-center gap-1">
          <Button asChild variant="ghost" size="icon-sm">
            <Link href={monthHref(shiftMonth(month, -1))} aria-label={t('previous')}>
              <ChevronLeft />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon-sm">
            <Link href={monthHref(shiftMonth(month, 1))} aria-label={t('next')}>
              <ChevronRight />
            </Link>
          </Button>
          <Button asChild variant="secondary" size="icon-sm">
            <Link href={calendarHref} aria-label={t('calendar')}>
              <CalendarDays />
            </Link>
          </Button>
        </div>
      </CardContent>
      <CardContent>
        {days.size === 0 ? (
          <p className="text-muted-foreground text-copy-14">{t('empty')}</p>
        ) : (
          <ol className="flex flex-col gap-5">
            {[...days].map(([day, daySessions]) => (
              <li key={day}>
                <h3 className="text-label-16 mb-2">{day}</h3>
                <ul className="flex flex-col gap-2">
                  {daySessions.map((session) => (
                    <li key={session.id} className="border-action text-label-14 border-l-4 pl-3">
                      {session.title}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
