import * as React from 'react'
import { Slot } from 'radix-ui'

import { cn } from '@/lib/utils'

type TrackCount = 1 | 2 | 3 | 4
type ResponsiveTracks = { base: TrackCount; md: TrackCount; lg: TrackCount }
type Tracks = TrackCount | ResponsiveTracks

const columnClasses: Record<TrackCount, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
}

const mdColumnClasses: Record<TrackCount, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
}

const lgColumnClasses: Record<TrackCount, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
}

const columnSpanClasses: Record<TrackCount, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
  4: 'col-span-4',
}

const mdColumnSpanClasses: Record<TrackCount, string> = {
  1: 'md:col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
  4: 'md:col-span-4',
}

const lgColumnSpanClasses: Record<TrackCount, string> = {
  1: 'lg:col-span-1',
  2: 'lg:col-span-2',
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
}

const rowSpanClasses: Record<TrackCount, string> = {
  1: 'row-span-1',
  2: 'row-span-2',
  3: 'row-span-3',
  4: 'row-span-4',
}

const mdRowSpanClasses: Record<TrackCount, string> = {
  1: 'md:row-span-1',
  2: 'md:row-span-2',
  3: 'md:row-span-3',
  4: 'md:row-span-4',
}

const lgRowSpanClasses: Record<TrackCount, string> = {
  1: 'lg:row-span-1',
  2: 'lg:row-span-2',
  3: 'lg:row-span-3',
  4: 'lg:row-span-4',
}

const guideClasses = {
  both: 'border-t border-l [&>[data-slot=guide-grid-cell]]:border-r [&>[data-slot=guide-grid-cell]]:border-b',
  rows: 'border-t [&>[data-slot=guide-grid-cell]]:border-b',
  columns: 'border-l [&>[data-slot=guide-grid-cell]]:border-r',
} as const

function trackClasses(
  tracks: Tracks,
  base: Record<TrackCount, string>,
  md: Record<TrackCount, string>,
  lg: Record<TrackCount, string>,
) {
  return typeof tracks === 'number'
    ? base[tracks]
    : cn(base[tracks.base], md[tracks.md], lg[tracks.lg])
}

type GuideGridProps = React.ComponentProps<'div'> & {
  /** A number stays fixed; an object defines mobile, tablet and desktop columns. */
  columns: Tracks
  /** Lines are decorative and do not change reading order or semantics. */
  guides?: keyof typeof guideClasses
  /** Clone a semantic container such as a ul or section. */
  asChild?: boolean
}

/**
 * A guide-led editorial grid. For ordinary gapped cards, use CardGrid or
 * Tailwind grid utilities instead. Cells stay in DOM order at every width.
 */
function GuideGrid({
  columns,
  guides = 'both',
  asChild = false,
  className,
  ...props
}: GuideGridProps) {
  const Comp = asChild ? Slot.Root : 'div'

  return (
    <Comp
      data-slot="guide-grid"
      data-guides={guides}
      className={cn(
        'border-grid-guide bg-surface-subtle text-foreground grid min-w-0',
        trackClasses(columns, columnClasses, mdColumnClasses, lgColumnClasses),
        guideClasses[guides],
        className,
      )}
      {...props}
    />
  )
}

type GuideGridCellProps = React.ComponentProps<'div'> & {
  /** A span cannot exceed the parent column count at any breakpoint. */
  columnSpan?: Tracks
  rowSpan?: Tracks
  /** A raised fill differentiates this tile from the shared subtle grid surface. */
  solid?: boolean
  /** Clone a semantic child such as an li, article or link. */
  asChild?: boolean
}

function GuideGridCell({
  columnSpan,
  rowSpan,
  solid = false,
  asChild = false,
  className,
  ...props
}: GuideGridCellProps) {
  const Comp = asChild ? Slot.Root : 'div'

  return (
    <Comp
      data-slot="guide-grid-cell"
      className={cn(
        'border-grid-guide p-card min-w-0',
        solid && 'bg-surface-raised',
        columnSpan &&
          trackClasses(columnSpan, columnSpanClasses, mdColumnSpanClasses, lgColumnSpanClasses),
        rowSpan && trackClasses(rowSpan, rowSpanClasses, mdRowSpanClasses, lgRowSpanClasses),
        className,
      )}
      {...props}
    />
  )
}

export { GuideGrid, GuideGridCell }
export type { GuideGridProps, GuideGridCellProps }
