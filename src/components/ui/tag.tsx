import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { X } from 'lucide-react'

import { cn } from '@/lib/utils'

const tagVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-xl border border-transparent font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow] outline-none focus-visible:ring-focus-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas aria-invalid:border-destructive-border [&>svg]:pointer-events-none mb-2',
  {
    variants: {
      variant: {
        default: 'tag-fill [--tag-fill-base:var(--info)]',
        secondary: 'tag-fill [--tag-fill-base:var(--brand-subtle)]',
        success: 'tag-fill [--tag-fill-base:var(--chip-success)]',
        destructive: 'tag-fill [--tag-fill-base:var(--chip-urgent)]',
        accent:
          'tag-fill [--tag-fill-base:var(--surface-hover)] [--tag-ink:var(--accent-foreground)]',
        promo:
          'tag-fill border-promo-border [--tag-fill-base:var(--promo)] [--tag-ink:var(--promo-foreground)]',
        outline:
          'border-border text-foreground [a&]:hover:border-border-hover [a&]:hover:bg-surface-hover [a&]:hover:text-accent-foreground',
        ghost:
          '[a&]:hover:bg-surface-hover [a&]:hover:text-accent-foreground [a&]:active:bg-surface-active',
        link: 'text-link link-hover-underline',
      },
      size: {
        sm: 'px-3.25 py-0.25 text-label-14 [&>svg]:size-3',
        md: 'px-4 py-0.75 text-label-14 [&>svg]:size-3.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'sm',
    },
  },
)

type TagProps = React.ComponentProps<'span'> &
  VariantProps<typeof tagVariants> & {
    asChild?: boolean
    /** Leading status dot, tinted to the tag's current text color. */
    dot?: boolean
    /** Renders a trailing ✕ button (removable pill). Ignored when `asChild`. */
    onRemove?: () => void
    /** Accessible label for the remove button (e.g. `Remove ${label}`). */
    removeLabel?: string
  }

/**
 * Tag — the text chip / pill family (category, status, attribute, promo, removable
 * filter pills). Distinct from `Badge` (`@/components/portal/badge`), which is the
 * branded SVG-designation family.
 */
function Tag({
  className,
  variant = 'default',
  size = 'sm',
  asChild = false,
  dot = false,
  onRemove,
  removeLabel = 'Remove',
  children,
  ...props
}: TagProps) {
  const Comp = asChild ? Slot.Root : 'span'

  // Slot requires a single child — dot/remove decorations only apply to the span form.
  if (asChild) {
    return (
      <Comp
        data-slot="tag"
        data-variant={variant}
        className={cn(tagVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </Comp>
    )
  }

  return (
    <Comp
      data-slot="tag"
      data-variant={variant}
      className={cn(tagVariants({ variant, size }), onRemove && 'pr-1', className)}
      {...props}
    >
      {dot && (
        <span aria-hidden className="mr-1 size-1.5 shrink-0 rounded-full bg-current opacity-80" />
      )}
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="-mr-0.5 ml-0.5 grid size-4 shrink-0 place-items-center transition-colors outline-none hover:underline focus-visible:ring-2 focus-visible:ring-current"
        >
          <X className="size-3" strokeWidth={2.5} />
        </button>
      )}
    </Comp>
  )
}

export { Tag, tagVariants }
export type { TagProps }
