'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Tag, type TagProps } from '@/components/ui/tag'
import { Input } from '@/components/ui/input'

export type TagInputProps = {
  /** Current tags (controlled). */
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
  /** Tag variant used for each tag pill. Defaults to `secondary`. */
  variant?: TagProps['variant']
  /** Cap the number of tags. */
  max?: number
  disabled?: boolean
  /** Accessible label for the text field. */
  'aria-label'?: string
  /** Id applied to the text field, e.g. so a `<FormLabel htmlFor>` can resolve to it. */
  id?: string
  /** Wired to `FormDescription`/`FormMessage` ids so field help and errors are announced. */
  'aria-describedby'?: string
  /**
   * Declared so `FormControl`'s Slot-injected value reaches the real `<input>` instead of
   * being discarded. Unlike `Combobox` — whose trigger is a `<button>`, where the attribute
   * is not valid — this component wraps an `<input>`, so an invalid field can be announced.
   */
  'aria-invalid'?: boolean
  className?: string
}

/**
 * Keyword / destination tag entry — a text field that adds removable pills. Controlled:
 * owns no source of truth, emits the full array on every add/remove. Pair with
 * react-hook-form via a `Controller`.
 */
export function TagInput({
  value,
  onChange,
  placeholder = 'Add a tag…',
  variant = 'secondary',
  max,
  disabled = false,
  'aria-label': ariaLabel = 'Add a tag',
  id,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid,
  className,
}: TagInputProps) {
  const [draft, setDraft] = useState('')
  const atMax = max != null && value.length >= max

  const add = () => {
    const tag = draft.trim()
    if (!tag || atMax) return
    // Case-insensitive de-dupe, preserving the existing entry.
    if (!value.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      onChange([...value, tag])
    }
    setDraft('')
  }

  const remove = (tag: string) => onChange(value.filter((t) => t !== tag))

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            } else if (e.key === 'Backspace' && !draft && value.length) {
              const last = value[value.length - 1]
              if (last != null) remove(last)
            }
          }}
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedby}
          aria-invalid={ariaInvalid}
          disabled={disabled || atMax}
        />
        <button
          type="button"
          onClick={add}
          disabled={disabled || atMax || !draft.trim()}
          aria-label="Add tag"
          className={cn(
            'border-border text-muted-foreground grid size-11 shrink-0 place-items-center rounded-lg border transition-colors',
            'hover:text-foreground hover:bg-surface-hover focus-visible:border-focus-ring focus-visible:ring-focus-ring outline-none focus-visible:ring-2',
            'disabled:pointer-events-none disabled:opacity-50',
          )}
        >
          <Plus className="size-4" />
        </button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <Tag
              key={tag}
              variant={variant}
              onRemove={disabled ? undefined : () => remove(tag)}
              removeLabel={`Remove ${tag}`}
            >
              {tag}
            </Tag>
          ))}
        </div>
      )}
    </div>
  )
}
