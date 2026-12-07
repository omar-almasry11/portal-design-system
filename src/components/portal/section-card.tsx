import { useId, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'

/** Stable id for a section's heading, so the section element can reference it. */
export function sectionHeadingId(id: string) {
  return `${id}-heading`
}

/**
 * A titled section of a page: the one card every edit form, profile and detail page groups its
 * content in (`EntityForm`, `/profile`, `/agency`, `/partner-profile`, an offer). Change the
 * section look here and every one of those pages follows.
 *
 * The title and the optional description stack above the body, which uses the full card width.
 * Rendered as a labelled `<section>`, so each section is a landmark; pass `id` when something
 * links to it (the edit form's rail and error summary do).
 *
 * `error` marks a card whose fields need attention: a red border, and the note (such as "2 fields
 * need attention") under the title with an icon, so the state never rests on colour alone.
 * `EntityForm` sets it from the form's errors; nothing else needs to.
 *
 * `aside` sits at the right of the title, for a note about the whole section (such as how often
 * its figures are updated).
 */
export function SectionCard({
  id,
  title,
  description,
  children,
  className,
  error,
  aside,
}: {
  id?: string
  title: string
  description?: string
  children: ReactNode
  className?: string
  error?: string
  aside?: ReactNode
}) {
  const generatedId = useId()
  const headingId = sectionHeadingId(id ?? generatedId)

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-invalid={error ? true : undefined}
      className={className}
    >
      <Card
        className={cn(
          'h-full',
          error && 'border-destructive-border ring-destructive-border ring-1',
        )}
      >
        {/*
          No `p-card` here: `Card` already supplies `py-card` and `CardContent`
          supplies `px-card`, which together give 1.5rem on all sides. Adding
          `p-card` would override `px-card` and stack a second 1.5rem of vertical
          padding inside Card's own, doubling the inset.
        */}
        <CardContent className="space-y-4">
          {/*
            `h2`, not `h1`: `PortalHeader` owns the page's only `h1` (the route title).
          */}
          {aside ? (
            // The margin sits on the row, where it collapses with the next spacing as the bare
            // heading's does, so both forms leave the same gap under the title.
            <div className="mb-heading flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
              <h2 id={headingId} className="mb-0">
                {title}
              </h2>
              {aside}
            </div>
          ) : (
            <h2 id={headingId} className="mb-heading">
              {title}
            </h2>
          )}
          {error && (
            <p className="text-destructive-strong text-copy-14 flex items-center gap-1.5">
              <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
              {error}
            </p>
          )}
          {description && <p className="text-muted-foreground text-copy-16 mb-8">{description}</p>}
          <div className="min-w-0">{children}</div>
        </CardContent>
      </Card>
    </section>
  )
}
