import type { ComponentType } from 'react'
import Link from 'next/link'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import { MasonryGrid } from './masonry-grid'

export type Feature = {
  /** Any SVG component that accepts a `className` and can be hidden from assistive technology. */
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  title: string
}

export type FeatureGridCta = {
  title: string
  ctaLabel: string
  ctaHref: string
}

export type FeatureGridAccent = 'brand' | 'action'

// Static class strings per accent (kept whole so Tailwind can detect them).
const ACCENTS: Record<
  FeatureGridAccent,
  { icon: string; title: string; ctaCard: string; ctaButton: string }
> = {
  brand: {
    icon: 'border-brand-ink text-brand-ink',
    title: 'text-brand-ink',
    ctaCard: 'bg-brand text-brand-foreground',
    ctaButton: 'text-brand-ink',
  },
  action: {
    icon: 'border-primary text-action-ink',
    title: 'text-action-ink',
    ctaCard: 'bg-primary text-primary-foreground',
    ctaButton: 'text-action-ink',
  },
}

/**
 * Responsive feature grid (3 / 2 / 1 columns). Icons, titles, and the optional
 * solid CTA card (label + link) are all passed in, so it can be reused anywhere.
 * `accent` chooses between the brand identity and the primary interaction role.
 */
export function FeatureGrid({
  features,
  cta,
  accent = 'brand',
  className,
}: {
  features: Feature[]
  cta?: FeatureGridCta
  accent?: FeatureGridAccent
  className?: string
}) {
  const c = ACCENTS[accent]

  return (
    <MasonryGrid className={cn('gap-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {features.map(({ icon: Icon, title }) => (
        <Card key={title} className="gap-section p-card min-h-56 justify-between">
          <span
            className={cn(
              'flex size-16 items-center justify-center rounded-full border-[1.5px]',
              c.icon,
            )}
          >
            <Icon aria-hidden className="size-7" />
          </span>
          <h3 className={c.title}>{title}</h3>
        </Card>
      ))}

      {cta && (
        <div
          className={cn(
            'gap-section p-card flex min-h-56 flex-col justify-between rounded-xl',
            c.ctaCard,
          )}
        >
          <h3 className="text-inherit">{cta.title}</h3>
          <Button asChild variant="secondary" className={cn('w-fit', c.ctaButton)}>
            <Link href={cta.ctaHref}>{cta.ctaLabel}</Link>
          </Button>
        </div>
      )}
    </MasonryGrid>
  )
}
