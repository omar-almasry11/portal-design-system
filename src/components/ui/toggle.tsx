'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Toggle as TogglePrimitive } from 'radix-ui'

import { cn } from '@/lib/utils'

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-button-14 whitespace-nowrap transition-[color,background-color,border-color,box-shadow] outline-none text-foreground hover:bg-surface-hover active:bg-surface-active focus-visible:ring-focus-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas disabled:pointer-events-none disabled:bg-surface-disabled disabled:text-foreground-disabled aria-invalid:border-destructive-border data-[state=on]:border-border-active data-[state=on]:bg-surface-selected data-[state=on]:text-foreground-selected data-[state=on]:hover:bg-surface-selected data-[state=on]:hover:text-foreground-selected disabled:data-[state=on]:border-border disabled:data-[state=on]:bg-surface-disabled disabled:data-[state=on]:text-foreground-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'border border-transparent bg-surface-raised',
        outline:
          'border border-border bg-surface-raised shadow-xs enabled:hover:border-border-hover',
      },
      size: {
        default: 'h-9 min-w-9 px-2',
        sm: 'h-8 min-w-8 px-1.5',
        lg: 'h-10 min-w-10 px-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
