'use client'

import { useTranslations } from 'next-intl'
import { useRef } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'

export type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  /** Names the action, e.g. "Discard changes" or "Remove image" — never a bare "OK". */
  confirmLabel: string
  /** Defaults to "Cancel" in the current locale. */
  cancelLabel?: string
  onConfirm: () => void
  /** `destructive` for actions that lose data or can't be undone. */
  tone?: 'default' | 'destructive'
}

/**
 * The one confirmation dialog: every "are you sure?" in the portal uses this rather than its
 * own `AlertDialog`, so copy placement, button order and focus behave the same everywhere.
 *
 * Controlled by the caller. Radix's alert-dialog focuses Cancel on open, so the safe choice is
 * the default and Enter never confirms by accident. Cancel, Escape, the close button and a click
 * outside the dialog all close it without calling `onConfirm`. The caller supplies translated copy; only the Cancel default lives here.
 *
 * On close, focus returns to whatever had it when the dialog opened. Radix returns focus to an
 * `AlertDialogTrigger`, and this dialog is opened from code (a guard, a row action) with no
 * trigger, so without this a keyboard user would be dropped at the top of the page.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  tone = 'default',
}: ConfirmDialogProps) {
  const t = useTranslations('Primitives.confirm')
  const destructive = tone === 'destructive'
  const returnFocusTo = useRef<HTMLElement | null>(null)

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className={cn('bg-card', destructive && 'border-destructive-border')}
        // The close button and a click outside close it like Cancel: never confirming.
        onDismiss={() => onOpenChange(false)}
        // Runs before Radix moves focus to Cancel, so the active element is still the opener.
        onOpenAutoFocus={() => {
          returnFocusTo.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
        }}
        onCloseAutoFocus={(event) => {
          const target = returnFocusTo.current
          returnFocusTo.current = null
          if (target?.isConnected) {
            event.preventDefault()
            target.focus()
          }
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle className={cn(destructive && 'text-destructive-strong')}>
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-foreground">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="w-full">
          <AlertDialogCancel className="w-full sm:flex-1">
            {cancelLabel ?? t('cancel')}
          </AlertDialogCancel>
          <AlertDialogAction className="w-full sm:flex-1" onClick={onConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
