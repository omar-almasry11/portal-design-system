'use client'

import * as React from 'react'
import { XIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

/**
 * The one close button every popup draws in its top corner: dialogs, confirmation dialogs and
 * sheets. A full 40px icon button (`size="icon"`), so it is an easy target on a phone, never a
 * bare 16px glyph. Its name defaults to "Close" in the reader's language; pass `label` to say
 * more ("Close the gallery").
 *
 * Wrap it in the primitive's own `Close` with `asChild` where there is one, so the primitive
 * closes itself; `ConfirmDialog` has none (the alert dialog keeps its single cancel action) and
 * passes `onClick` instead.
 */
function PopupCloseButton({
  className,
  label,
  ...props
}: React.ComponentProps<typeof Button> & { label?: string }) {
  const t = useTranslations('Primitives')

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      data-slot="popup-close"
      className={cn(
        'text-muted-foreground hover:text-foreground absolute top-3 right-3',
        className,
      )}
      {...props}
    >
      <XIcon aria-hidden="true" />
      <span className="sr-only">{label ?? t('close')}</span>
    </Button>
  )
}

export { PopupCloseButton }
