'use client'

import * as React from 'react'
import { Label as LabelPrimitive } from 'radix-ui'

import { cn } from '@/lib/utils'

/**
 * The one mark for "this field is required", shared by every label and by the form key that
 * explains it. Hidden from assistive tech: the control itself says it is required (`required`
 * on a native input, or a name that includes "required" on a button-based picker), so reading
 * "star" as well would only add noise.
 */
function RequiredMarker({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="required-marker"
      aria-hidden="true"
      className={cn('text-destructive-strong', className)}
      {...props}
    >
      *
    </span>
  )
}

type LabelProps = React.ComponentProps<typeof LabelPrimitive.Root> & {
  /** Marks the field as required with the shared red asterisk after the label text. */
  required?: boolean
}

function Label({ className, required, children, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      data-required={required || undefined}
      className={cn(
        'text-label-14 flex items-center gap-2 leading-none select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
      {/* Pulled back into the label's gap so the mark sits against the text, not apart from it. */}
      {required && <RequiredMarker className="-ms-1.5" />}
    </LabelPrimitive.Root>
  )
}

export { Label, RequiredMarker }
