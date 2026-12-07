'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'

import { greetingFor, type GreetingKey } from '@/lib/greeting'
import { cn } from '@/lib/utils'

import { Illustration } from './illustration'

export type HomeGreetingProps = {
  /** Every greeting in the reader's language (`Home.greeting`), read on the server. */
  greetings: Record<GreetingKey, string>
  /** The signed-in user's name, after the greeting. Left out, the greeting stands alone. */
  name?: string
  /** Where the name links to: the user's profile, only when they may open it. */
  profileHref?: string
  /**
   * A fixed moment to greet for (stories and tests). Left out, the reader's own clock decides, in
   * their browser.
   */
  now?: Date
  className?: string
}

const noSubscription = () => () => {}

/**
 * The home page greeting: the brand beach illustration, then "Good
 * morning", "Good afternoon" or "Good evening" by the reader's own clock, or the day's greeting on a
 * holiday ("Merry Christmas"), then the user's name, linked to their profile (`lib/greeting.ts`).
 *
 * Only the reader's browser knows their time of day, so the server renders the line hidden and the
 * browser shows it with the right greeting as soon as the page is live: a wrong greeting is never
 * shown, not even for a moment.
 */
export function HomeGreeting({ greetings, name, profileHref, now, className }: HomeGreetingProps) {
  const live = useSyncExternalStore(
    noSubscription,
    () => greetingFor(new Date()),
    () => null,
  )
  const key = now ? greetingFor(now) : live

  return (
    // Compact (one 24 px line beside a 40 px drawing), so the home page's cards start high on the
    // screen.
    <div className={cn('flex min-w-0 items-center gap-2', className)}>
      <Illustration
        src="/placeholders/illustrations/welcome.svg"
        width={906}
        height={1024}
        className="w-10 shrink-0"
      />
      <p
        className={cn(
          'text-brand-ink text-heading-24 min-w-0 truncate font-light',
          key === null && 'invisible',
        )}
      >
        {greetings[key ?? 'morning']}
        {name && (
          <>
            {', '}
            {profileHref ? (
              <Link href={profileHref} className="font-medium hover:underline">
                {name}
              </Link>
            ) : (
              <span className="font-medium">{name}</span>
            )}
          </>
        )}
      </p>
    </div>
  )
}
