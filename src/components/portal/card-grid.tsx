import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { MasonryGrid } from './masonry-grid'

export type CardGridColumns = 2 | 3 | 4

const columnClasses: Record<CardGridColumns, string> = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  // Match MediaGallery: 4-up at `lg` so density is visible in Storybook and typical portal widths.
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

/**
 * Responsive card grid. Defaults to 3 columns at `lg` (1 → 2 at `sm` → 3 at `lg`).
 * Pass `columns` for max density (4-up also at `lg`); use `className` for spacing/extras only.
 * A child can span wider with a col-span utility (e.g. `sm:col-span-2`) — used
 * for the featured card.
 *
 * A `MasonryGrid`, like every grid of cards: each card goes into the shortest column, so a short
 * card never leaves an empty space under it.
 */
export function CardGrid({
  children,
  columns = 3,
  className,
}: {
  children: ReactNode
  columns?: CardGridColumns
  className?: string
}) {
  return (
    <MasonryGrid className={cn('gap-grid', columnClasses[columns], className)}>
      {children}
    </MasonryGrid>
  )
}
