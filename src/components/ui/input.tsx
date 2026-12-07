import * as React from 'react'

import { fieldControlClassName } from '@/components/ui/control-styles'
import { cn } from '@/lib/utils'

/** The text-input look, exported so a native `<select>` beside an Input can match it. */
const inputClassName = cn(
  fieldControlClassName,
  'selection:bg-action selection:text-action-foreground file:text-foreground text-copy-16 file:text-button-14 h-9 w-full min-w-0 rounded-md border px-3 py-1 shadow-xs file:inline-flex file:h-7 file:border-0 file:bg-transparent file:font-medium',
)

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input type={type} data-slot="input" className={cn(inputClassName, className)} {...props} />
  )
}

export { Input, inputClassName }
