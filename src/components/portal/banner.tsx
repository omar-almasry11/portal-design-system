import type { ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const bannerTones = {
  default: 'bg-muted text-foreground',
  primary: 'bg-brand text-brand-foreground',
  accent: 'bg-secondary text-secondary-foreground',
  info: 'bg-info-surface/30 dark:bg-info-surface text-info-foreground',
  warning: 'bg-destructive-surface text-destructive-strong',
  // Sits among cards on a content page: the Card surface and border.
  surface: 'border-border bg-surface-raised text-card-foreground border',
  // Dark promotional strip.
  inverse: 'bg-inverse text-inverse-foreground',
} as const

export const bannerVariants = cva(
  'flex flex-col gap-6 rounded-xl p-8 sm:flex-row sm:items-center sm:justify-between max-w-xl',
  {
    variants: { variant: bannerTones },
    defaultVariants: { variant: 'default' },
  },
)

export type BannerProps = {
  title: string
  description?: ReactNode
  icon?: ReactNode
  /** Trailing action, e.g. a <Button>. */
  action?: ReactNode
  /**
   * Edge-to-edge image beside the text (a product shot, a magazine cover). It stacks above the
   * text in a narrow column and sits beside it once the banner is wide enough.
   */
  media?: ReactNode
  /** Which side the media sits on when side by side. */
  mediaPosition?: 'start' | 'end'
  /**
   * `end` (default) puts the action at the far end of the strip; `below` puts it under the
   * description, aligned with the text. Banners with media always place it below.
   */
  actionPlacement?: 'end' | 'below'
  className?: string
} & VariantProps<typeof bannerVariants>

function BannerText({
  title,
  description,
  icon,
  children,
}: Pick<BannerProps, 'title' | 'description' | 'icon'> & { children?: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      {/* Same 72ch text measure as inside a card. */}
      <div className="max-w-card-measure min-w-0">
        <h3 className="text-heading-24 sm:text-heading-32 text-pretty text-inherit">{title}</h3>
        {description && <p className="text-copy-16 mt-0.5">{description}</p>}
        {children && <div className="mt-4">{children}</div>}
      </div>
    </div>
  )
}

/**
 * Full-width promotional / announcement / alert banner. Distinct from FeatureGrid's
 * grid CTA card — this is a single horizontal strip for promotions, enrolment calls and alerts.
 */
export function Banner({
  title,
  description,
  icon,
  action,
  media,
  mediaPosition = 'end',
  actionPlacement = 'end',
  variant,
  className,
}: BannerProps) {
  const actionSlot = action && (
    <div className="w-full shrink-0 sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{action}</div>
  )

  if (!media && actionPlacement === 'below') {
    return (
      <div className={cn(bannerVariants({ variant }), 'sm:items-start', className)}>
        <BannerText title={title} description={description} icon={icon}>
          {actionSlot}
        </BannerText>
      </div>
    )
  }

  if (!media) {
    return (
      <div className={cn(bannerVariants({ variant }), className)}>
        <BannerText title={title} description={description} icon={icon} />
        {actionSlot}
      </div>
    )
  }

  // Container queries, not viewport breakpoints: a banner usually sits in a column narrower
  // than the viewport (the /home main column beside the newsfeed rail). The `@container` lives
  // on the outer element and `overflow-hidden` on the inner one, because the two on one element
  // collapse its height in Chromium (see TestimonialCarousel).
  return (
    <div className={cn('@container', className)}>
      <div
        className={cn(
          'flex min-h-75 flex-col overflow-hidden rounded-xl',
          bannerTones[variant ?? 'default'],
          mediaPosition === 'start' ? '@xl:flex-row' : '@xl:flex-row-reverse',
        )}
      >
        <div className="aspect-video w-full shrink-0 overflow-hidden *:size-full @xl:aspect-auto @xl:w-2/5">
          {media}
        </div>
        <div className="flex flex-1 flex-col items-start justify-center gap-4 p-5 @xl:p-6">
          <BannerText title={title} description={description} icon={icon} />
          {actionSlot}
        </div>
      </div>
    </div>
  )
}
