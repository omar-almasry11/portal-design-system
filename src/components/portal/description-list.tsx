import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

export type DescriptionListItem = {
  label: string
  value: ReactNode
  /** Optional leading icon, shown beside the label at the list's one icon size. */
  icon?: LucideIcon
  /** Span every column, for a long value (an address, a paragraph), as a wide form field does. */
  fullWidth?: boolean
  /** Extra classes on the value, for a taller control that needs more room under the label. */
  valueClassName?: string
}

/**
 * Semantic label/value list for record details. The responsive grid keeps profile, contract,
 * and contact data visually consistent across detail pages; two columns by default, as the edit
 * forms lay out their fields. For links in a value, use `ContactLink`.
 *
 * The columns follow the width the list has, not the screen's (a container query), so the same
 * card shows one column in a profile's narrow right column and two in the wide one
 * (`ProfileLayout` moves cards between them).
 */
export function DescriptionList({
  items,
  columns = 2,
  className,
}: {
  items: DescriptionListItem[]
  columns?: 1 | 2 | 3
  className?: string
}) {
  const columnClass =
    columns === 1
      ? 'grid-cols-1'
      : columns === 3
        ? '@md:grid-cols-2 @3xl:grid-cols-3'
        : '@md:grid-cols-2'

  return (
    <div className="@container">
      <dl className={cn('grid gap-x-8 gap-y-6', columnClass, className)}>
        {items.map(({ label, value, icon: Icon, fullWidth, valueClassName }) => (
          <div
            key={label}
            className={cn(
              'min-w-0',
              Icon && 'grid grid-cols-[auto_minmax(0,1fr)] gap-x-2',
              fullWidth && 'col-span-full',
            )}
          >
            {/* The icon lives inside the term. A wrapper div in a dl may only contain dt and dd. */}
            <dt
              className={cn(
                'text-foreground text-copy-18 mb-0 font-semibold',
                Icon && 'col-span-2 grid grid-cols-subgrid items-center',
              )}
            >
              {Icon ? (
                <span className="text-brand-ink">
                  <Icon aria-hidden className="size-5 shrink-0 stroke-2" />
                </span>
              ) : null}
              {label}
            </dt>
            <dd
              className={cn(
                'text-copy-16 -mt-1 font-medium wrap-anywhere',
                Icon && 'col-start-2',
                valueClassName,
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
