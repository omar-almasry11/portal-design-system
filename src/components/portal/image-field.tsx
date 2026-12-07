'use client'

import { useEffect, useRef, useState } from 'react'
import { ImageIcon, Loader2, Pencil, Trash2 } from 'lucide-react'

import type { ImageMutationResult } from '@/lib/forms/media-context'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { MediaUploader } from './media-uploader'

/** How the stored image is actually rendered on the profile, so the editor matches it. */
export type ImageFieldShape = 'square' | 'banner'

export type ImageFieldProps = {
  /** The stored absolute URL, or `''`. */
  value: string
  /** A local edit — pasting a URL. Marks the form dirty; saved with the rest of the form. */
  onChange: (next: string) => void
  onBlur?: () => void
  /** Used for the trigger's accessible name and the panel heading. */
  label: string
  shape?: ImageFieldShape
  disabled?: boolean
  id?: string
  'aria-describedby'?: string
  /**
   * Store a file against the record. Absent means no upload endpoint exists for this
   * field, and the panel says so instead of offering an action that cannot work.
   *
   * The handler owns persistence *and* updating the form value — by the time it
   * resolves `ok`, the new URL is already saved, so this component does not also call
   * `onChange` and re-dirty a field that is now clean.
   */
  onUpload?: (file: File) => Promise<ImageMutationResult>
  /** Clear the stored image. Same contract as `onUpload`. Absent falls back to `onChange('')`. */
  onRemove?: () => Promise<ImageMutationResult>
  /**
   * Whether a pasted URL is a way to fill the field. False for a column only an upload may
   * write (the advisor's photo): the panel then offers Upload and Remove alone.
   */
  allowUrl?: boolean
  accept?: string
  className?: string
}

const SHAPE_FRAME: Record<ImageFieldShape, string> = {
  // Full-width card like the banner field; the logo stays contained and centered
  // inside it, matching the padded square on the profile hero.
  square: 'aspect-square w-full rounded-xl p-3',
  banner: 'aspect-3/1 w-full rounded-lg',
}

const SHAPE_FIT: Record<ImageFieldShape, string> = {
  square: 'max-h-full max-w-full object-contain',
  banner: 'size-full object-cover',
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Edit control for a single image on a record — the profile picture and the banner.
 *
 * The image *is* the control: click it to change it. That is what people expect of an
 * avatar or a cover photo, and it is what the URL text box this replaced got wrong —
 * a text field asks a member to go find a hosted image somewhere else first.
 *
 * Three ways to fill it, in the order they are useful: upload a file, paste a URL, or
 * remove what is there. Pasting stays because the server stores these columns as URLs and
 * plenty of partners already have a CDN link.
 *
 * **Upload and Remove save immediately** — they go through one server endpoint that
 * stores the file and points the column at it in a single transaction, so a failed
 * relate cannot orphan a file. Pasting a URL is an ordinary field edit and saves with
 * the form. The panel says which is which rather than leaving it to be discovered.
 */
export function ImageField({
  value,
  onChange,
  onBlur,
  label,
  shape = 'banner',
  disabled = false,
  id,
  'aria-describedby': ariaDescribedby,
  onUpload,
  onRemove,
  allowUrl = true,
  accept = 'image/jpeg,image/png,image/webp',
  className,
}: ImageFieldProps) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<'upload' | 'remove' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const [broken, setBroken] = useState<string | null>(null)
  const [draftUrl, setDraftUrl] = useState(value)
  const lastOpen = useRef(open)

  const url = value.trim()
  // Tracks *which* URL failed rather than a boolean, so a new value clears the failure
  // state without an effect that sets state during render.
  const showPreview = url.length > 0 && broken !== url

  useEffect(() => {
    // Reopening should show the value as it stands now, not the draft abandoned last time.
    if (open && !lastOpen.current) {
      setDraftUrl(value)
      setError(null)
      setPending(null)
    }
    lastOpen.current = open
  }, [open, value])

  const handleUpload = async (files: File[]) => {
    const file = files[0]
    if (!file || !onUpload) return

    setError(null)
    setPending(`${file.name} (${formatBytes(file.size)})`)
    setBusy('upload')
    const result = await onUpload(file)
    setBusy(null)

    if (result.ok) {
      setPending(null)
      setOpen(false)
    } else {
      setError(result.message)
    }
  }

  const handleRemove = async () => {
    setError(null)
    if (!onRemove) {
      // No endpoint: clearing is just a field edit, saved with the rest of the form.
      onChange('')
      setOpen(false)
      return
    }

    setBusy('remove')
    const result = await onRemove()
    setBusy(null)
    if (result.ok) setOpen(false)
    else setError(result.message)
  }

  return (
    <div className={cn('space-y-2', className)}>
      <Popover open={open} onOpenChange={disabled ? undefined : setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            id={id}
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={showPreview ? `${label} — change image` : `${label} — add an image`}
            // `aria-describedby` only, as on `Combobox` and `DateField`: `aria-invalid`
            // is not a supported property of the implicit `button` role.
            aria-describedby={ariaDescribedby}
            onBlur={onBlur}
            className={cn(
              'group border-border bg-surface-raised enabled:hover:border-border-hover enabled:hover:bg-surface-hover relative overflow-hidden border transition-colors outline-none',
              shape === 'square' ? 'flex items-center justify-center' : 'block',
              'focus-visible:border-focus-ring focus-visible:ring-focus-ring focus-visible:ring-2',
              'disabled:bg-surface-disabled disabled:text-foreground-disabled disabled:cursor-not-allowed',
              !showPreview && 'border-dashed',
              SHAPE_FRAME[shape],
            )}
          >
            {showPreview ? (
              // eslint-disable-next-line @next/next/no-img-element -- arbitrary partner CDN hosts; not in next.config images
              <img src={url} alt="" className={SHAPE_FIT[shape]} onError={() => setBroken(url)} />
            ) : (
              <span className="text-muted-foreground flex size-full flex-col items-center justify-center gap-1 px-3 text-center">
                <ImageIcon className="size-6" aria-hidden="true" />
                <span className="text-copy-14">
                  {url.length > 0 ? 'That URL did not load' : 'No image yet'}
                </span>
              </span>
            )}

            {/* Always present for pointer users on hover, and for keyboard users on focus —
                otherwise the affordance is invisible until someone guesses to click. */}
            <span
              className={cn(
                'text-label-14 bg-overlay text-overlay-foreground absolute inset-0 flex items-center justify-center gap-2 opacity-0 transition-opacity',
                'group-hover:opacity-100 group-focus-visible:opacity-100',
              )}
              aria-hidden="true"
            >
              <Pencil className="size-4" />
              Change
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent
          side="right"
          align="start"
          sideOffset={8}
          collisionPadding={16}
          style={{
            maxWidth: 'min(calc(100vw - 2rem), var(--radix-popover-content-available-width))',
          }}
          className="max-h-[var(--radix-popover-content-available-height)] w-96 space-y-4 overflow-y-auto"
        >
          <div>
            <p className="text-copy-14 font-medium">{label}</p>
            <p className="text-muted-foreground text-copy-14">
              {onUpload
                ? allowUrl
                  ? 'Uploading or removing saves right away. A pasted URL saves with the rest of the form.'
                  : 'Uploading or removing saves right away.'
                : 'Paste a link to an image that is already hosted somewhere.'}
            </p>
          </div>

          {onUpload ? (
            <MediaUploader
              multiple={false}
              accept={accept}
              disabled={busy !== null}
              hint="JPG, PNG, or WebP, up to 5 MB"
              onSelect={handleUpload}
            />
          ) : (
            <p className="text-muted-foreground text-copy-14 rounded-md border border-dashed p-3">
              File upload is not available for this field yet.
            </p>
          )}

          {busy === 'upload' && pending && (
            <p className="text-muted-foreground text-copy-14 flex items-center gap-2">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Uploading {pending}…
            </p>
          )}

          {error && (
            <p role="alert" className="text-destructive-strong text-copy-14">
              {error}
            </p>
          )}

          {allowUrl && (
            <div className="space-y-2">
              <label className="text-copy-14 font-medium" htmlFor={`${id ?? label}-url`}>
                Or paste an image URL
              </label>
              <div className="flex items-center gap-2">
                <Input
                  id={`${id ?? label}-url`}
                  type="url"
                  value={draftUrl}
                  onChange={(event) => setDraftUrl(event.target.value)}
                  placeholder="https://…"
                  disabled={busy !== null}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busy !== null || draftUrl.trim() === value.trim()}
                  onClick={() => {
                    onChange(draftUrl.trim())
                    setOpen(false)
                  }}
                >
                  Apply
                </Button>
              </div>
            </div>
          )}

          {url.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="w-full"
              disabled={busy !== null}
              onClick={handleRemove}
            >
              {busy === 'remove' ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              Remove image
            </Button>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}
