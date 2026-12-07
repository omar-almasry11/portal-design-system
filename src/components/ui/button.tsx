import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-button-16 whitespace-normal text-center break-words no-underline transition-[color,background-color,border-color,box-shadow,opacity] outline-none focus-visible:ring-focus-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive-border [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        // Primary CTA — system accent (orange)
        default: 'bg-action text-action-foreground hover:bg-action-hover active:bg-action-active',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-active',
        // Neutral outline — dismiss / Cancel (not a CTA)
        outline:
          'border-border bg-surface-raised hover:border-border-hover hover:bg-surface-hover hover:text-foreground active:bg-surface-active focus-visible:bg-surface-hover focus-visible:text-foreground border',
        // Secondary CTA — raised surface, action-colored text and icon
        secondary:
          'border-action bg-surface-raised text-action-ink hover:border-action-hover hover:bg-surface-hover hover:text-action-ink-hover active:border-action-active active:bg-surface-active active:text-action-ink-active focus-visible:bg-surface-hover focus-visible:text-action-ink border',
        ghost: 'hover:bg-surface-hover hover:text-accent-foreground active:bg-surface-active',
        // Link — Ocean, via --link
        link: 'text-link link-text rounded-none',
      },
      size: {
        default: 'min-h-10 px-6 py-2 has-[>svg]:px-5',
        xs: "min-h-7 gap-1 px-3 py-1 text-button-14 has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3",
        sm: 'min-h-9 px-4 py-1.5 text-button-14 has-[>svg]:px-3',
        lg: 'min-h-11 px-8 py-2.5 has-[>svg]:px-6',
        icon: 'size-10',
        'icon-xs': "size-7 [&_svg:not([class*='size-'])]:size-3",
        // Match icon-xs/icon: pin SVG size so Lucide glyphs center in the square hit target
        // (base `size-5` is too large for a 36px control and reads as off-center).
        'icon-sm': "size-9 [&_svg:not([class*='size-'])]:size-4",
        'icon-lg': 'size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
