'use client'

import type { MouseEvent, Ref } from 'react'
import { CircleAlert } from 'lucide-react'

import type { ErrorSummaryGroup } from '@/lib/forms/error-summary'

const linkClassName =
  'text-destructive-strong focus-visible:ring-focus-ring rounded-sm underline underline-offset-2 outline-none hover:no-underline focus-visible:ring-2'

/**
 * What went wrong with a save, at the top of an edit form: the cards with a problem, each linking
 * to its card, and under each the fields, each linking to its field. Selecting a field scrolls to
 * it and puts the cursor in it (`onSelectField`), so the user can fix it at once.
 *
 * Presentational: `EntityForm` works out the groups from the form's errors
 * (`lib/forms/error-summary.ts`) and moves focus here after a failed save. `notices` are messages
 * with no field to link to (the server could not be reached, or refused a field this form does
 * not draw).
 */
export function FormErrorSummary({
  ref,
  title,
  intro,
  groups,
  notices = [],
  onSelectField,
}: {
  ref?: Ref<HTMLDivElement>
  title: string
  intro?: string
  groups: ErrorSummaryGroup[]
  notices?: string[]
  /** Take the user to the field (`path`), or to its card when the field cannot be found. */
  onSelectField: (path: string, sectionId: string) => void
}) {
  const select = (path: string, sectionId: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    onSelectField(path, sectionId)
  }

  return (
    <div
      ref={ref}
      role="alert"
      // Focusable without joining the tab order, so a failed save can move focus here.
      tabIndex={-1}
      data-slot="form-error-summary"
      className="border-destructive-border bg-destructive-surface text-destructive-strong text-copy-14 focus-visible:ring-focus-ring rounded-xl border p-4 outline-none focus-visible:ring-2"
    >
      <p className="text-label-16 flex items-center gap-2">
        <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
        {title}
      </p>
      {intro && <p className="mt-1">{intro}</p>}

      {groups.length > 0 && (
        <ul className="mt-3 space-y-3">
          {groups.map((group) => (
            <li key={group.sectionId}>
              <a href={`#${group.sectionId}`} className={`${linkClassName} text-label-14`}>
                {group.sectionTitle}
              </a>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {group.items.map((item) => (
                  <li key={item.path}>
                    <a
                      href={`#${item.controlId ?? group.sectionId}`}
                      onClick={select(item.path, group.sectionId)}
                      className={linkClassName}
                    >
                      {item.label && item.message
                        ? `${item.label}: ${item.message}`
                        : (item.label ?? item.message)}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      {notices.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {/* Keyed by index: two notices can carry the same text. */}
          {notices.map((notice, index) => (
            <li key={index}>{notice}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
