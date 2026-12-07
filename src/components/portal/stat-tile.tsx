import type { ReactNode } from 'react'
import { cva } from 'class-variance-authority'
import { ArrowDown } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'

/** The coloured square an icon sits in when a tile has a `tone`. */
const iconToneVariants = cva(
  'inline-flex size-9 shrink-0 items-center justify-center rounded-md [&>svg]:size-5',
  {
    variants: {
      tone: {
        action: 'bg-action text-action-foreground',
        brand: 'bg-brand text-brand-foreground',
        // `info` itself is bordeaux under a dark foreground (unreadable): the surface pair reads.
        info: 'bg-info-surface text-info-foreground',
        neutral: 'bg-surface-subtle text-foreground',
      },
    },
  },
)

export type StatTileTone = 'action' | 'brand' | 'info' | 'neutral'

/**
 * Single metric tile (label + value + optional icon/hint). Value stays sans (data, not a heading).
 *
 * With a `tone`, the tile leads with its icon in a coloured square beside the label, the way a
 * dashboard's summary row reads (Revenue Management). `action` adds a link at the foot of the
 * tile, such as "View" to the section the figure comes from; tiles in one `StatRow` share a
 * height, so their links line up.
 */
export function StatTile({
  label,
  value,
  icon,
  hint,
  tone,
  action,
  className,
}: {
  label: string
  value: ReactNode
  icon?: ReactNode
  hint?: ReactNode
  tone?: StatTileTone
  action?: { label: string; href: string }
  className?: string
}) {
  return (
    <Card className={cn('p-card-compact h-full gap-1', className)}>
      {tone ? (
        <div className="mb-2 flex items-center gap-3">
          {icon && (
            <span aria-hidden className={iconToneVariants({ tone })}>
              {icon}
            </span>
          )}
          <p className="text-label-16 text-foreground">{label}</p>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <p className="text-muted-foreground text-copy-14">{label}</p>
          {icon && <span className="text-muted-foreground shrink-0">{icon}</span>}
        </div>
      )}
      <div className="text-foreground text-heading-32">{value}</div>
      {hint && <p className="text-muted-foreground text-copy-14">{hint}</p>}
      {action && (
        <a
          href={action.href}
          className="text-link link-text hover:text-foreground text-label-14 mt-auto inline-flex w-fit items-center gap-1 pt-3"
        >
          {action.label}
          <ArrowDown aria-hidden className="size-4" />
        </a>
      )}
    </Card>
  )
}

/** Responsive row of StatTiles. */
export function StatRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('gap-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4', className)}>
      {children}
    </div>
  )
}
