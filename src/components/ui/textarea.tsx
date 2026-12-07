import * as React from 'react'

import { fieldControlClassName } from '@/components/ui/control-styles'
import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        fieldControlClassName,
        'text-copy-16 flex field-sizing-content min-h-16 w-full rounded-md border px-3 py-2 shadow-xs',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
