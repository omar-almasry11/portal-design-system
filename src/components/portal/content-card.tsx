import type { ReactNode } from 'react'
import Link from 'next/link'
import { ImageIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'

export type ContentCardProps = {
  /** Optional: leave it out when the media already carries the title (an event hero). */
  title?: string
  /** Makes the whole card a link (and applies the interactive hover lift). */
  href?: string
  /** Small meta line above the title (date, category…). */
  eyebrow?: ReactNode
  /** A `Tag` (type / points / category), rendered above the title (or over the image when featured). */
  badge?: ReactNode
  description?: ReactNode
  /** Clamp the description to two lines (default). Turn off for a full-width promotion. */
  clampDescription?: boolean
  /** CTA / actions row below the description. */
  footer?: ReactNode
  /** Custom media (image or logo). Falls back to a labelled placeholder. */
  media?: ReactNode
  mediaLabel?: string
  /** `cover` for photos (default); `contain` pads a brand logo on a cream field. */
  mediaFit?: 'cover' | 'contain'
  /**
   * Shape of the media frame on a standard card: `video` (16:9, default) or `wide` (2:1, for
   * advertisement artwork, whose logos sit at the edges and must not be cropped).
   */
  mediaAspect?: 'video' | 'wide'
  /** Large, image-dominant card with overlaid text (e.g. "Partner of the Month"). */
  featured?: boolean
  className?: string
}

export function MediaBox({
  media,
  label,
  fit = 'cover',
  className,
}: {
  media?: ReactNode
  label?: string
  fit?: 'cover' | 'contain'
  className?: string
}) {
  if (media) {
    return (
      <div
        className={cn(
          'bg-muted overflow-hidden',
          fit === 'contain' && 'bg-brand-surface flex items-center justify-center p-6',
          className,
        )}
      >
        {media}
      </div>
    )
  }
  return (
    <div
      className={cn(
        'bg-muted text-muted-foreground flex flex-col items-center justify-center gap-1.5',
        className,
      )}
    >
      <ImageIcon className="size-6" />
      {label && <span className="text-label-14 px-2 text-center">{label}</span>}
    </div>
  )
}

export function ContentCard({
  title,
  href,
  eyebrow,
  badge,
  description,
  clampDescription = true,
  footer,
  media,
  mediaLabel,
  mediaFit = 'cover',
  mediaAspect = 'video',
  featured = false,
  className,
}: ContentCardProps) {
  const card = featured ? (
    <Card interactive={!!href} className={cn('relative min-h-72 overflow-hidden p-0', className)}>
      <MediaBox
        media={media}
        label={mediaLabel}
        fit={mediaFit}
        className="absolute inset-0 size-full"
      />
      <div className="scrim-bottom absolute inset-0" />
      <div className="p-card-compact text-scrim-foreground [&_h3]:text-scrim-foreground [&_h4]:text-scrim-foreground absolute inset-x-0 bottom-0 flex flex-col gap-1">
        {badge && <div className="mb-1">{badge}</div>}
        {eyebrow && <div className="text-copy-14">{eyebrow}</div>}
        {title && <h3>{title}</h3>}
        {description && (
          <p className={cn('text-copy-14', clampDescription && 'line-clamp-2')}>{description}</p>
        )}
        {footer && <div className="mt-4">{footer}</div>}
      </div>
    </Card>
  ) : (
    <Card interactive={!!href} className={cn('h-full gap-0 overflow-hidden py-0', className)}>
      <MediaBox
        media={media}
        label={mediaLabel}
        fit={mediaFit}
        className={cn('w-full', mediaAspect === 'wide' ? 'aspect-2/1' : 'aspect-video')}
      />
      <CardContent className="py-card-snug flex flex-1 flex-col justify-between gap-6">
        <div className="min-w-0">
          {eyebrow && <div className="text-muted-foreground text-copy-14 mb-1">{eyebrow}</div>}
          {badge && <div className="mb-1">{badge}</div>}
          {title && <h3>{title}</h3>}
          {description && (
            <p
              className={cn(
                'text-muted-foreground text-copy-16',
                title && 'mt-1',
                clampDescription && 'line-clamp-2',
              )}
            >
              {description}
            </p>
          )}
        </div>
        {footer && <div className="w-full [&>*]:w-full">{footer}</div>}
      </CardContent>
    </Card>
  )

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {card}
      </Link>
    )
  }
  return card
}
