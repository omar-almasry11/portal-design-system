'use client'

import * as React from 'react'
import { Switch as SwitchPrimitive } from 'radix-ui'

import { fieldControlClassName, choiceControlClassName } from '@/components/ui/control-styles'
import { cn } from '@/lib/utils'

function Switch({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: 'sm' | 'default'
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        fieldControlClassName,
        choiceControlClassName,
        'peer group/switch inline-flex shrink-0 items-center rounded-full border shadow-xs data-[size=default]:h-[1.15rem] data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          'bg-foreground-secondary data-[state=checked]:bg-action-foreground group-disabled/switch:bg-foreground-disabled pointer-events-none block rounded-full ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0 motion-reduce:transition-none',
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
