'use client'

import { useId, useState } from 'react'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import {
  useFieldArray,
  useFormContext,
  useFormState,
  useWatch,
  type Control,
  type UseFormReturn,
} from 'react-hook-form'

import type {
  FormFieldDef,
  FormSectionDef,
  RepeatableRemoval,
  RepeatableRemoveConfirmation,
} from '@/lib/forms/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from './confirm-dialog'
import { FieldRenderer } from './field-renderer'

type Item = Record<string, unknown>
type Form = UseFormReturn<Record<string, unknown>>

/**
 * What the form's owner lends one repeatable section: the behaviour this generic component
 * cannot know. Both are optional; without them an item is removed from the form at once and the
 * next Save sends the shorter list.
 */
export type RepeatableSectionHandlers = {
  /**
   * The confirmation to ask before `item` is removed, or `null` to remove it without asking
   * (an item that was never saved).
   */
  confirmRemove?: (item: Item) => RepeatableRemoveConfirmation | null
  /**
   * Runs once the removal is confirmed, before the item leaves the form: an immediate delete on
   * the server, for example. `{ ok: false }` keeps the item and shows the message on it.
   */
  onRemove?: (item: Item, form: Form) => Promise<RepeatableRemoval>
}

/**
 * The body of a `repeatable` section of `EntityForm`: a list of items, each a group of the
 * section's `itemFields` rendered by the same `FieldRenderer` as every other control, so an
 * item's server errors land on its own inputs (`testimonials.1.writer`).
 *
 * The items live in the form under the section's id. Add appends an empty item and is disabled
 * once `maxItems` is reached; that is a comfort only, and the server's refusal of the whole list
 * shows above the items (`<id>.root`). Nothing here validates a value.
 */
export function RepeatableSection({
  section,
  handlers = {},
}: {
  section: FormSectionDef
  handlers?: RepeatableSectionHandlers
}) {
  const form = useFormContext<Record<string, unknown>>()
  const config = section.repeatable!
  const name = section.id
  // The rows' heading ids. `useFieldArray`'s keys are random and made again in the browser, so an id
  // built from one differs from the server's HTML (a hydration mismatch); `useId` and the row's
  // place are the same on both. The key stays the React key, which is what it is for.
  const idBase = useId()
  // `keyName` keeps the item's own `id` (a stored row's key) out of the generated React key. The
  // cast says what the generic form cannot: the value under this section's id is a list of items.
  const { fields, append, remove } = useFieldArray({
    control: form.control as unknown as Control<Record<string, Item[]>>,
    name,
    keyName: 'key',
  })
  const items = (useWatch({ control: form.control, name }) as Item[] | undefined) ?? []
  const { errors } = useFormState({ control: form.control, name })
  const listError = errors[name] as { root?: { message?: string }; message?: string } | undefined
  const listMessage = listError?.root?.message ?? listError?.message

  const [pending, setPending] = useState<{
    index: number
    confirm: RepeatableRemoveConfirmation
  } | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({})

  const atLimit = config.maxItems !== undefined && fields.length >= config.maxItems

  const titleOf = (index: number) => {
    const value = items[index]?.[config.itemTitleKey]
    return typeof value === 'string' && value.trim()
      ? value.trim()
      : (config.untitledItemLabel ?? '')
  }

  const removeNow = async (index: number) => {
    const key = fields[index]?.key
    if (!key) return
    setItemErrors((current) => {
      const next = { ...current }
      delete next[key]
      return next
    })
    if (handlers.onRemove) {
      setBusyKey(key)
      const result = await handlers.onRemove(items[index] ?? {}, form)
      setBusyKey(null)
      if (!result.ok) {
        setItemErrors((current) => ({ ...current, [key]: result.message }))
        return
      }
    }
    remove(index)
  }

  const requestRemove = (index: number) => {
    const confirm = handlers.confirmRemove?.(items[index] ?? {}) ?? null
    if (confirm) setPending({ index, confirm })
    else void removeNow(index)
  }

  const emptyItem = () =>
    Object.fromEntries(config.itemFields.map((field) => [field.key, ''])) as Item

  return (
    <div className="space-y-4">
      {listMessage && (
        <p
          role="alert"
          // The list's own error, found by the form's error summary (`<id>.root`).
          data-field-path={`${name}.root`}
          className="text-destructive-strong text-copy-14"
        >
          {listMessage}
        </p>
      )}

      {fields.length === 0 && config.emptyMessage && (
        <p className="text-muted-foreground text-copy-14 rounded-md border border-dashed p-4">
          {config.emptyMessage}
        </p>
      )}

      {fields.map((field, index) => {
        const title = titleOf(index)
        const busy = busyKey === field.key
        const headingId = `${idBase}-${name}-${index}-heading`
        return (
          <div
            key={field.key}
            role="group"
            aria-labelledby={headingId}
            aria-busy={busy || undefined}
            className="border-border space-y-4 rounded-xl border p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 id={headingId} className="text-label-16 min-w-0 font-semibold break-words">
                {title}
              </h3>
              {config.removeLabel && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyKey !== null}
                  aria-label={config.removeItemLabel?.replace('{title}', title)}
                  onClick={() => requestRemove(index)}
                >
                  {busy ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 aria-hidden="true" />
                  )}
                  {config.removeLabel}
                </Button>
              )}
            </div>
            {itemErrors[field.key] && (
              <p role="alert" className="text-destructive-strong text-copy-14">
                {itemErrors[field.key]}
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {config.itemFields.map((itemField) => (
                <div key={itemField.key} className={cn(spansBoth(itemField) && 'sm:col-span-2')}>
                  <FieldRenderer field={itemField} name={`${name}.${index}.${itemField.key}`} />
                </div>
              ))}
            </div>
          </div>
        )
      })}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={atLimit}
          aria-describedby={atLimit && config.maxItemsMessage ? `${name}-limit` : undefined}
          onClick={() => append(emptyItem())}
        >
          <Plus aria-hidden="true" />
          {config.addLabel}
        </Button>
        {atLimit && config.maxItemsMessage && (
          <p id={`${name}-limit`} className="text-muted-foreground text-copy-14">
            {config.maxItemsMessage}
          </p>
        )}
      </div>

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
        title={pending?.confirm.title ?? ''}
        description={pending?.confirm.description ?? ''}
        confirmLabel={pending?.confirm.confirmLabel ?? ''}
        tone="destructive"
        onConfirm={() => {
          if (pending) void removeNow(pending.index)
          setPending(null)
        }}
      />
    </div>
  )
}

function spansBoth(field: FormFieldDef) {
  return field.colSpan === 2 || field.control === 'textarea' || field.control === 'richtext'
}
