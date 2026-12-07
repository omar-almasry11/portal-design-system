'use client'

import { useState } from 'react'
import { format, isValid, parseISO } from 'date-fns'
import { CalendarIcon, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import {
  dropdownTriggerInteractionClassName,
  fieldControlClassName,
} from '@/components/ui/control-styles'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

/**
 * The wire format. The server sends and stores dates as `YYYY-MM-DD`, so that is what this
 * control stores — never a `Date`, and never an ISO datetime, either of which would let a
 * timezone offset shift the day between the browser and the server.
 */
const WIRE_FORMAT = 'yyyy-MM-dd'

/** What the member reads. Unambiguous across en-CA/en-US, unlike any all-numeric form. */
const DISPLAY_FORMAT = 'd MMM yyyy'

/**
 * How far the year dropdown reaches either side of the date in the field. Contract travel
 * dates run years out, and month-arrow navigation would be a dozen clicks each way; the
 * dropdown caption needs an explicit range to render at all.
 */
const YEAR_RANGE = 10

export type DateFieldProps = {
  /** `YYYY-MM-DD`, or `''` for no date. */
  value: string
  onChange: (next: string) => void
  onBlur?: () => void
  placeholder?: string
  disabled?: boolean
  id?: string
  'aria-label'?: string
  'aria-describedby'?: string
  /** Set by `FormControl` on a field with an error: drawn as the error border, never as ARIA. */
  'aria-invalid'?: boolean | 'true' | 'false'
  className?: string
}

/**
 * Edit control for a nullable date field, such as the travel start and end dates on a
 * commission contract.
 *
 * Built on the existing `Calendar` (react-day-picker) inside a `Popover`, mirroring
 * `Combobox`'s trigger so a date sits in a form row looking like every other control.
 *
 * Clearing is a first-class action, not "select the same date again": these fields are
 * nullable, an unset contract date is normal, and the empty string maps back to `null` on
 * the way out.
 */
export function DateField({
  value,
  onChange,
  onBlur,
  placeholder = 'Pick a date',
  disabled = false,
  id,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid,
  className,
}: DateFieldProps) {
  const [open, setOpen] = useState(false)

  // A value that does not parse is shown as unset rather than crashing the picker — the
  // field is free text as far as this component can prove, and imported rows may hold anything.
  const parsed = value ? parseISO(value) : undefined
  const selected = parsed && isValid(parsed) ? parsed : undefined

  // Bounds for the year dropdown, anchored on the date being edited so an old contract
  // opens somewhere useful rather than on the current year.
  const anchorYear = (selected ?? new Date()).getFullYear()

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          // Closing the picker is the field losing focus as far as validation is
          // concerned; without this, react-hook-form never marks it touched.
          if (!next) onBlur?.()
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            id={id}
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            /*
             * Composed, not bare: `aria-label` overrides contents, so labelling this
             * "Travel Start" alone would hide whether a date is set and which one.
             */
            aria-label={
              ariaLabel
                ? `${ariaLabel}, ${selected ? format(selected, DISPLAY_FORMAT) : placeholder}`
                : undefined
            }
            // `aria-describedby` only, for the reason spelled out in `Combobox`:
            // `aria-invalid` is not a supported property of the implicit `button` role.
            aria-describedby={ariaDescribedby}
            data-invalid={ariaInvalid === true || ariaInvalid === 'true' || undefined}
            className={cn(
              'text-copy-14 flex h-9 w-full items-center justify-between gap-2 rounded-md border px-3 outline-none',
              fieldControlClassName,
              dropdownTriggerInteractionClassName,
              !selected && 'text-foreground-secondary disabled:text-foreground-disabled',
            )}
          >
            <span className="truncate">
              {selected ? format(selected, DISPLAY_FORMAT) : placeholder}
            </span>
            <CalendarIcon className="size-4 shrink-0 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            captionLayout="dropdown"
            startMonth={new Date(anchorYear - YEAR_RANGE, 0)}
            endMonth={new Date(anchorYear + YEAR_RANGE, 11)}
            selected={selected}
            defaultMonth={selected}
            onSelect={(date) => {
              onChange(date ? format(date, WIRE_FORMAT) : '')
              setOpen(false)
            }}
            autoFocus
          />
        </PopoverContent>
      </Popover>

      {selected && !disabled && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={ariaLabel ? `Clear ${ariaLabel.toLowerCase()}` : 'Clear date'}
          className={cn(
            'border-border text-muted-foreground grid size-9 shrink-0 place-items-center rounded-md border transition-colors',
            'hover:text-foreground hover:bg-surface-hover active:bg-surface-active focus-visible:border-focus-ring focus-visible:ring-focus-ring outline-none focus-visible:ring-2',
          )}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
