import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

function Card({
  className,
  interactive = false,
  ...props
}: React.ComponentProps<'div'> & {
  /** Adds the DS hover elevation (Card `type=onHover`). Use for clickable cards. */
  interactive?: boolean
}) {
  return (
    <div
      data-slot="card"
      className={cn(
        // Raised surface + named boundary states; interactive cards never invent their own hover fill.
        'border-border bg-surface-raised text-card-foreground gap-section py-card text-copy-16 flex flex-col rounded-xl border transition-[background-color,border-color,box-shadow]',
        // Text inside a card never runs longer than the card measure (72ch), however wide the card.
        '[&_:is(h1,h2,h3,h4,h5,h6,p,li,blockquote)]:max-w-card-measure',
        interactive &&
          'hover:border-border-hover hover:shadow-card-hover focus-within:border-border-active focus-within:shadow-card-hover',
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        // Headings (h1–h4) carry their own `mb-heading` for normal document flow, but
        // here the Card's own `gap-*` already spaces the header from CardContent —
        // reset that margin so the two don't stack into a doubled gap.
        'px-card [.border-b]:pb-card @container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 has-data-[slot=card-action]:grid-cols-[1fr_auto] [&_h1]:mb-0 [&_h2]:mb-0 [&_h3]:mb-0 [&_h4]:mb-0',
        className,
      )}
      {...props}
    />
  )
}

const cardTitleVariants = cva('', {
  variants: {
    /** `default` titles a page section (`SectionCard`); `sm` titles a compact card in a grid or rail. */
    size: { default: 'text-heading-32', sm: 'text-heading-24' },
  },
  defaultVariants: { size: 'default' },
})

/**
 * The card's heading. A real heading element, so the card sits in the page outline: `h3` by
 * default, `as="h2"` when the card is a top-level section of the page. The type role carries the
 * size, weight and family; the colour comes from the base heading style.
 */
function CardTitle({
  as: Heading = 'h3',
  size,
  className,
  ...props
}: React.ComponentProps<'h3'> &
  VariantProps<typeof cardTitleVariants> & {
    as?: 'h2' | 'h3' | 'h4'
  }) {
  return (
    <Heading
      data-slot="card-title"
      className={cn(cardTitleVariants({ size }), className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('text-muted-foreground text-copy-16', className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('px-card', className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('px-card [.border-t]:pt-card flex items-center', className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent }
