'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Check, FileText, TriangleAlert, Upload, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'

export type UploadItem = {
  id: string
  name: string
  sizeLabel?: string
  status: 'uploading' | 'done' | 'error'
  progress?: number
  error?: string
}

/**
 * Presentational upload UI (dropzone + file list with progress/status). Controlled:
 * the parent owns `files` and performs the actual **atomic** upload-and-relate to a
 * single server endpoint from `onSelect`.
 */
export function MediaUploader({
  files = [],
  onSelect,
  onRemove,
  accept,
  multiple = true,
  hint,
  disabled,
  className,
}: {
  files?: UploadItem[]
  onSelect?: (files: File[]) => void
  onRemove?: (id: string) => void
  accept?: string
  multiple?: boolean
  hint?: ReactNode
  disabled?: boolean
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const emit = (list: FileList | null) => {
    if (list && list.length > 0) onSelect?.(Array.from(list))
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!disabled) emit(e.dataTransfer.files)
        }}
        className={cn(
          'border-border bg-surface-raised text-foreground focus-visible:ring-focus-ring flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center transition-colors outline-none focus-visible:ring-2',
          dragging
            ? 'border-border-active bg-surface-active'
            : 'hover:border-border-hover hover:bg-surface-hover',
          disabled && 'bg-surface-disabled text-foreground-disabled pointer-events-none',
        )}
      >
        <span className="bg-secondary text-secondary-foreground flex size-10 items-center justify-center rounded-full">
          <Upload className="size-5" />
        </span>
        <p className="text-copy-14 font-medium">
          Drag &amp; drop, or <span className="text-link">browse</span>
        </p>
        {hint && <p className="text-muted-foreground text-copy-14">{hint}</p>}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          /*
           * `sr-only` clips the input, it does not remove it from the tab order, and the
           * wrapper's `tabIndex={-1}` only covers the wrapper. Without this a disabled
           * dropzone still put an unnamed, invisible file picker in the form's tab order.
           */
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            emit(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="flex flex-col gap-2">
          {files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 rounded-lg border p-3">
              <FileText className="text-muted-foreground size-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-copy-14 truncate font-medium">{f.name}</p>
                  {f.sizeLabel && (
                    <span className="text-muted-foreground text-copy-14 shrink-0">
                      {f.sizeLabel}
                    </span>
                  )}
                </div>
                {f.status === 'uploading' && (
                  <Progress value={f.progress ?? 0} className="mt-2 h-1.5" />
                )}
                {f.status === 'error' && (
                  <p className="text-destructive-strong text-copy-14 mt-1">
                    {f.error ?? 'Upload failed'}
                  </p>
                )}
              </div>
              {f.status === 'done' && <Check className="text-success-strong size-4 shrink-0" />}
              {f.status === 'error' && (
                <TriangleAlert className="text-destructive-strong size-4 shrink-0" />
              )}
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(f.id)}
                  aria-label={`Remove ${f.name}`}
                  className="text-muted-foreground hover:text-foreground shrink-0 transition-colors"
                >
                  <X className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
