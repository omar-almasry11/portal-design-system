import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { SearchX } from 'lucide-react'

import { cn } from '@/lib/utils'

export function EmptyState({
  icon: Icon = SearchX,
  media,
  title,
  description,
  action,
  align = 'center',
  headingLevel,
  className,
}: {
  icon?: LucideIcon
  /** Replaces the Lucide icon, for a branded illustration. */
  media?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  /** `start` places the icon and copy on the left. */
  align?: 'center' | 'start'
  /**
   * Render the title as a heading of this level, when the state is the page's main content: 1 for
   * a full-page notice outside the portal shell (`AuthNotice`, `MeUnavailableNotice`), 2 inside it
   * (the no-access page). Unset, the title is a paragraph, as inside a list or card.
   */
  headingLevel?: 1 | 2 | 3 | 4
  className?: string
}) {
  const start = align === 'start'
  const Title = headingLevel ? (`h${headingLevel}` as const) : 'p'

  return (
    <div
      className={cn(
        'text-muted-foreground flex rounded-lg border border-dashed',
        start
          ? 'items-center justify-start gap-4 p-6 text-left'
          : 'flex-col items-center justify-center gap-2 p-10 text-center',
        className,
      )}
    >
      {media ?? <Icon className="size-8 shrink-0" />}
      <div className={cn(start && 'min-w-0')}>
        {/* A heading keeps the paragraph's look: the level is for the outline, not the size. */}
        <Title
          className={cn(
            'text-foreground font-medium',
            headingLevel && 'text-copy-16 mb-0 font-sans',
          )}
        >
          {title}
        </Title>
        {description && (
          <p className={cn('text-copy-14', start ? 'mt-0.5' : 'max-w-sm')}>{description}</p>
        )}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  )
}
