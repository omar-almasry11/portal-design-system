'use client'

import { useId, useState } from 'react'
import { CircleAlert } from 'lucide-react'
import { toast } from 'sonner'

import { Combobox } from '@/components/ui/combobox'
import { Label } from '@/components/ui/label'

export type ExclusionPartner = { id: string; name: string }

export type ExclusionChange = { ok: true } | { ok: false; message: string }

export type PartnerExclusionsEditorLabels = {
  label: string
  help: string
  placeholder: string
  searchPlaceholder: string
  empty: string
  /** With `{name}`: the toast after a partner is excluded. */
  excluded: string
  /** With `{name}`: the toast after a partner is no longer excluded. */
  included: string
  failed: string
}

const named = (template: string, name: string) => template.replaceAll('{name}', name)

/**
 * The partners an agency excludes from communications, changed one at a time and saved at once:
 * pick a partner to exclude it, remove its chip to stop. Each change calls `onExclude` or
 * `onInclude` (on `/agency/edit`, calls to the server), shows a toast
 * when it is done, and is undone on screen with the refusal under the field when it is not. One
 * change runs at a time, so the list on screen never runs ahead of the server.
 *
 * It is not part of the form's values: it never makes the form dirty and the form's Save does not
 * send it. `candidates` are the partners that may be excluded; an excluded partner that has since
 * left the list stays as a chip, so it can still be removed.
 */
export function PartnerExclusionsEditor({
  candidates,
  initial,
  labels,
  onExclude,
  onInclude,
  disabled = false,
}: {
  candidates: ExclusionPartner[]
  initial: ExclusionPartner[]
  labels: PartnerExclusionsEditorLabels
  onExclude: (partnerId: string) => Promise<ExclusionChange>
  onInclude: (partnerId: string) => Promise<ExclusionChange>
  disabled?: boolean
}) {
  const helpId = useId()
  const errorId = useId()
  const [excluded, setExcluded] = useState(() => initial.map((partner) => partner.id))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nameOf = new Map([...candidates, ...initial].map((partner) => [partner.id, partner.name]))
  const options = [...nameOf].map(([value, label]) => ({ value, label }))

  const change = async (next: string[]) => {
    const added = next.find((id) => !excluded.includes(id))
    const removed = excluded.find((id) => !next.includes(id))
    const partnerId = added ?? removed
    if (!partnerId) return

    const before = excluded
    const name = nameOf.get(partnerId) ?? ''
    setError(null)
    setExcluded(next)
    setBusy(true)
    const result = await (added ? onExclude(partnerId) : onInclude(partnerId))
    setBusy(false)
    if (result.ok) {
      toast.success(named(added ? labels.excluded : labels.included, name))
    } else {
      setExcluded(before)
      setError(result.message || labels.failed)
    }
  }

  return (
    <div className="grid gap-2">
      <Label id={`${helpId}-label`}>{labels.label}</Label>
      <Combobox
        multiple
        searchable
        options={options}
        value={excluded}
        onChange={(next) => void change(next)}
        disabled={disabled || busy}
        placeholder={labels.placeholder}
        searchPlaceholder={labels.searchPlaceholder}
        emptyText={labels.empty}
        aria-label={labels.label}
        aria-describedby={error ? `${helpId} ${errorId}` : helpId}
        aria-invalid={error ? true : undefined}
      />
      <p id={helpId} className="text-muted-foreground text-copy-14">
        {labels.help}
      </p>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-destructive-strong text-copy-14 flex items-start gap-1.5"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
