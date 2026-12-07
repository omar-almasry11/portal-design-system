'use client'

import Link from 'next/link'
import { X } from 'lucide-react'
import { MorphIcon } from 'morphicons/react'
import { useState, type ReactNode, Ref } from 'react'

import { Check, ChevronLeft, ChevronsLeft, Save } from '@/lib/icons/lucide-icon-data'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { MorphStateIcon } from '@/components/ui/morph-expand-icon'

/**
 * Sticky header for an `EntityForm`: back link, record title, and the Cancel/Save
 * pair. One copy sticks to the top, so Save is always reachable without scrolling.
 *
 * `Save` submits the surrounding `<form>` (type="submit"). `Cancel` calls back
 * instead of navigating so the form can intercept and confirm when there are unsaved
 * changes.
 *
 * Stacks the title block above the Cancel/Save pair below `lg` (tablet and smaller),
 * then sits in a row on desktop so Save stays on the right.
 */
export function FormActionBar({
  title,
  description,
  backHref,
  backLabel = 'Back',
  isDirty = false,
  isSubmitting = false,
  isSaveSuccessful = false,
  onBack,
  onCancel,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  className,
  ref,
}: {
  title: string
  description?: ReactNode
  backHref: string
  backLabel?: string
  isDirty?: boolean
  isSubmitting?: boolean
  /** Transient confirmed-success state; changes the Save icon to a checkmark. */
  isSaveSuccessful?: boolean
  /** When set, Back is a button (so the form can confirm) instead of a plain link. */
  onBack?: () => void
  onCancel: () => void
  submitLabel?: string
  cancelLabel?: string
  className?: string
  /**
   * Exposes the sticky row itself so `EntityForm` can measure its height. It must land
   * on this element rather than a wrapper: a wrapper is exactly as tall as the row, and
   * a sticky element cannot travel outside its containing block, so wrapping it would
   * stop it sticking at all.
   */
  ref?: Ref<HTMLDivElement>
}) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [backActive, setBackActive] = useState(false)

  const backClassName =
    'text-action-ink hover:text-action-ink-hover active:text-action-ink-active link-hover-underline text-copy-16 inline-flex shrink-0 items-center gap-1 self-start leading-none font-medium'

  const backInteractionHandlers = {
    onMouseEnter: () => setBackActive(true),
    onMouseLeave: () => setBackActive(false),
    onFocus: () => setBackActive(true),
    onBlur: () => setBackActive(false),
  }

  const backIcon = <BackMorphIcon active={backActive} prefersReducedMotion={prefersReducedMotion} />

  return (
    <div
      ref={ref}
      // `top-20` (80px), not `top-0`: `PortalHeader` is `sticky top-0 z-30` and ~80px
      // tall in the same scrolling container, so at `top-0` this row slides underneath
      // it and Save stops being reachable. `EntityForm` measures this bar and sets the
      // rail `top`, section `scroll-mt`, and scroll-spy `rootMargin` from the live height.
      // The generous sticky spacing is present before the bar sticks as well: reserving
      // the same geometry on both sides of the threshold prevents the rail from jumping.
      className={cn(
        'bg-background/95 sticky top-20 z-20 flex flex-col items-stretch gap-5 pt-6 pb-3 backdrop-blur lg:mb-12 lg:flex-row lg:items-center lg:justify-between lg:gap-6',
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-6">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={backClassName}
            {...backInteractionHandlers}
          >
            {backIcon}
            {backLabel}
          </button>
        ) : (
          <Link href={backHref} className={backClassName} {...backInteractionHandlers}>
            {backIcon}
            {backLabel}
          </Link>
        )}
        <div className="min-w-0">
          {/*
              `h2`, not `h1`: `PortalHeader` renders the page's `h1` (the route title)
              on every portal route, so a second `h1` here would give the page two
              top-level headings. `SectionCard` titles are also `h2`, so they read as
              siblings of this one rather than nested under it.
            */}
          <h2 className="mb-heading">{title}</h2>
          {description && <p className="text-muted-foreground text-copy-16">{description}</p>}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            <X className="size-4" aria-hidden="true" />
            {cancelLabel}
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting || isSaveSuccessful}
            aria-busy={isSubmitting || undefined}
            className={isSaveSuccessful ? 'disabled:opacity-100' : undefined}
          >
            <span
              data-slot="save-status-icon"
              data-state={isSaveSuccessful ? 'success' : 'idle'}
              className="inline-flex"
            >
              <MorphStateIcon
                icon={isSaveSuccessful ? Check : Save}
                size={16}
                className="size-4"
                prefersReducedMotion={prefersReducedMotion}
              />
            </span>
            {submitLabel}
          </Button>
        </div>
        {/*
            Always rendered, empty when clean: a live region inserted into the DOM together
            with its content is announced unreliably across screen readers. Mounting the
            region up front and only changing its text gives assistive tech something to
            observe. Submitting supersedes the dirty hint.
          */}
        <span className="text-destructive-strong text-copy-14 min-h-5" role="status">
          {isDirty && !isSubmitting ? 'Unsaved changes' : ''}
        </span>
      </div>
    </div>
  )
}

function BackMorphIcon({
  active,
  prefersReducedMotion,
}: {
  active: boolean
  prefersReducedMotion: boolean
}) {
  const icon = prefersReducedMotion || !active ? ChevronLeft : ChevronsLeft

  return (
    <MorphIcon
      icon={icon}
      spring="snappy"
      size={18}
      reducedMotion={prefersReducedMotion ? 'user' : 'never'}
      aria-hidden
      className="shrink-0"
    />
  )
}
