import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

/**
 * Page-level heading row. The global topbar already shows the route title, so
 * on most pages you'll pass just `description` + `actions` (e.g. the Partners
 * "Partners at a Glance — Download the list here" line); `title` is optional.
 *
 * Stacks until `md` so the actions never squeeze the description on hamburger
 * layouts (sidebar collapses below md).
 */
export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title?: string
  description?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'mb-4 flex min-w-0 flex-col items-stretch gap-4 md:flex-row md:items-start md:justify-between',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {title && <h1>{title}</h1>}
        {description && (
          <div className="text-muted-foreground text-copy-14 text-pretty">{description}</div>
        )}
      </div>
      {actions && <div className="w-full min-w-0 shrink-0 md:w-auto">{actions}</div>}
    </div>
  )
}
