'use client'

import * as React from 'react'
import { Progress as ProgressPrimitive } from 'radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const progressVariants = cva('bg-primary/20 relative overflow-hidden rounded-full', {
  variants: {
    orientation: {
      horizontal: 'h-2 w-full',
      // Fills from the bottom; the caller gives it a height (a thermometer beside a scale).
      vertical: 'h-full w-3',
    },
    tone: {
      default: '',
      success: 'bg-muted',
    },
  },
  defaultVariants: { orientation: 'horizontal', tone: 'default' },
})

const indicatorTone = {
  default: 'bg-primary',
  success: 'bg-success',
} as const

function Progress({
  className,
  value,
  orientation = 'horizontal',
  tone = 'default',
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & VariantProps<typeof progressVariants>) {
  // Over 100 (a target passed) draws a full bar; the caller states the real figure in text.
  const filled = Math.max(0, Math.min(100, value || 0))
  const vertical = orientation === 'vertical'

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      data-orientation={orientation}
      className={cn(progressVariants({ orientation, tone }), className)}
      // Passed on so the bar announces its value (`aria-valuenow`), not only draws it.
      value={value === null || value === undefined ? value : filled}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          'h-full w-full flex-1 transition-transform motion-reduce:transition-none',
          vertical && 'rounded-full',
          indicatorTone[tone ?? 'default'],
        )}
        style={{
          transform: vertical ? `translateY(${100 - filled}%)` : `translateX(-${100 - filled}%)`,
        }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress, progressVariants }
