import type { ReactNode } from 'react'
import Link from 'next/link'

import { cn } from '@/lib/utils'
import { Badge, type BadgeVariant } from '@/components/portal/badge'
import { Card } from '@/components/ui/card'

export type PartnerCardProps = {
  name: string
  /** Makes the whole card a link (and applies the interactive hover lift). */
  href?: string
  /** The partner type ("Cruise", "Hotel/Resort"), shown under the name. */
  typeLabel?: string
  tagline?: string
  /**
   * The partner's logo, drawn on a transparent background: it sits straight on the card, not
   * on a tinted media box. An `<Image>` that caps its own size (e.g. `h-auto max-h-24 w-auto
   * max-w-full`) or a `PlaceholderLogo`.
   */
  logo?: ReactNode
  /**
   * `contain` (default) centres a logo with breathing room; `cover` fills the area edge to edge,
   * for a partner that only has a photo.
   */
  logoFit?: 'contain' | 'cover'
  /** Designation badges in the card's top-right corner (pills: Strategic Partner…). */
  badges?: BadgeVariant[]
  className?: string
}

function withLink(href: string | undefined, card: ReactNode) {
  return href ? (
    <Link href={href} className="block h-full">
      {card}
    </Link>
  ) : (
    card
  )
}

/**
 * A partner in the directory: logo centred on the card, its
 * designation badges in the top-right corner, then name, type and tagline.
 */
export function PartnerCard({
  name,
  href,
  typeLabel,
  tagline,
  logo,
  logoFit = 'contain',
  badges = [],
  className,
}: PartnerCardProps) {
  return withLink(
    href,
    <Card
      interactive={!!href}
      className={cn('relative h-full min-h-80 gap-0 overflow-hidden py-0', className)}
    >
      {badges.length > 0 && (
        // Pills are 160px wide but never more than three quarters of the card.
        <div className="absolute top-3 right-3 z-10 flex w-3/4 flex-col items-end gap-1.5">
          {badges.map((variant) => (
            // The pill's own artwork is an outline: back it so it reads over a photo too.
            <span key={variant} className="bg-surface-raised block max-w-full rounded-full">
              <Badge variant={variant} className="block h-auto w-40 max-w-full" />
            </span>
          ))}
        </div>
      )}
      <div
        className={cn(
          'flex h-44 items-center justify-center',
          logoFit === 'cover' ? 'mb-card-snug *:size-full *:object-cover' : 'px-8 pt-10 pb-2',
        )}
      >
        {logo}
      </div>
      <div className="px-card-snug pb-card-snug flex flex-1 flex-col gap-0.5">
        <h3 className="text-heading-20 mb-0">{name}</h3>
        {typeLabel && <p className="text-copy-14 text-muted-foreground">{typeLabel}</p>}
        {tagline && (
          <p className="text-copy-16 text-muted-foreground mt-2 line-clamp-2">{tagline}</p>
        )}
      </div>
    </Card>,
  )
}

export type PartnerSpotlightCardProps = {
  name: string
  href?: string
  description?: string
  /** Full-bleed photo (an `<Image>` with `object-cover`). */
  image: ReactNode
  /** The stamp laid over the photo's corner. */
  badge?: { variant: BadgeVariant; eyebrow?: string }
  className?: string
}

/**
 * A highlighted partner (Partner of the Month): a full-bleed photo, the name and description in
 * the top-left corner over a gradient, and the designation stamp in the bottom-right corner.
 */
export function PartnerSpotlightCard({
  name,
  href,
  description,
  image,
  badge,
  className,
}: PartnerSpotlightCardProps) {
  return withLink(
    href,
    <Card
      interactive={!!href}
      className={cn('relative h-full min-h-80 gap-0 overflow-hidden p-0', className)}
    >
      <div className="absolute inset-0 *:size-full">{image}</div>
      {/* Darkens the top of the photo, where the name sits. */}
      <div className="scrim-top absolute inset-0" />
      <div className="p-card-compact text-scrim-foreground absolute inset-x-0 top-0">
        <h3 className="text-scrim-foreground mb-1">{name}</h3>
        {description && (
          <p className="text-copy-14 text-scrim-foreground line-clamp-3">{description}</p>
        )}
      </div>
      {badge && (
        <Badge
          variant={badge.variant}
          eyebrow={badge.eyebrow}
          className="absolute right-4 bottom-4 w-24"
        />
      )}
    </Card>,
  )
}
