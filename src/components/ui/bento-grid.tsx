import * as React from 'react'
import { Slot } from 'radix-ui'

import { cn } from '@/lib/utils'

const bentoSizes = {
  standard: '',
  wide: 'md:col-span-2 xl:col-span-2',
  tall: 'xl:row-span-2',
  feature: 'md:col-span-2 xl:col-span-2 xl:row-span-2',
  full: 'md:col-span-2 xl:col-span-4',
} as const

type BentoGridProps = React.ComponentProps<'div'> & {
  /** Clone a semantic collection such as a ul. */
  asChild?: boolean
}

/**
 * A content-sized card grid: one track on mobile, two on tablet, four on wide
 * screens. The grid owns tracks and gaps; each card chooses its footprint.
 */
function BentoGrid({ asChild = false, className, ...props }: BentoGridProps) {
  const Comp = asChild ? Slot.Root : 'div'

  return (
    <Comp
      data-slot="bento-grid"
      className={cn(
        'gap-grid grid min-w-0 auto-rows-auto grid-cols-1 md:grid-cols-2 xl:grid-cols-4',
        className,
      )}
      {...props}
    />
  )
}

type BentoGridItemProps = React.ComponentProps<'div'> & {
  /** A card's importance/content determines its footprint, not its position. */
  size?: keyof typeof bentoSizes
  /** Clone a Card, li, article or link rather than adding a wrapper. */
  asChild?: boolean
}

function BentoGridItem({
  size = 'standard',
  asChild = false,
  className,
  ...props
}: BentoGridItemProps) {
  const Comp = asChild ? Slot.Root : 'div'

  return (
    <Comp
      data-bento-size={size}
      className={cn('min-w-0', bentoSizes[size], className)}
      {...props}
    />
  )
}

export { BentoGrid, BentoGridItem }
export type { BentoGridProps, BentoGridItemProps }
