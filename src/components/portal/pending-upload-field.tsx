'use client'

import { Info } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MediaUploader } from './media-uploader'

export type PendingUploadFieldProps = {
  /** File types the real control will take — shown to set expectations, not enforced. */
  accept?: string
  /** Size/format guidance rendered inside the dropzone. */
  hint?: string
  /** What this is waiting on, in the member's language. One sentence. */
  note: string
  className?: string
}

/**
 * The upload UI a member will get, rendered inert until the server can receive a file.
 *
 * The server stores single images as URL strings and has no table, storage or upload
 * endpoint for image sets or documents yet, so there is nothing to POST to.
 *
 * Showing the real dropzone disabled, with the reason stated, is deliberate: it tells a
 * member what they will be able to do and a reviewer what is missing. Swap it for the live
 * control by replacing the usage, not by editing this file.
 *
 * Pairs with `MediaUploader`, which stays the presentational dropzone; the atomic
 * upload-and-relate call belongs to whatever wires it up.
 */
export function PendingUploadField({ accept, hint, note, className }: PendingUploadFieldProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <MediaUploader disabled accept={accept} hint={hint} />
      <p className="text-muted-foreground text-copy-14 flex items-start gap-2">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{note}</span>
      </p>
    </div>
  )
}
