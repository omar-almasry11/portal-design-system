'use client'

import { useTranslations } from 'next-intl'

import { cn } from '@/lib/utils'
import { Tag } from '@/components/ui/tag'
import type { FilterDef, SearchFilterState } from './search-filter-bar'

type ActivePill = { filterId: string; value: string; label: string }

/**
 * Active-filter chips row with a clear-all. Reads the
 * same `{ search, filters }` state `SearchFilterBar` emits and renders one
 * removable pill per selected option, plus a "Clear all". Render it directly
 * above a `DataList`/`DataTable`. Controlled — emits the next state on removal.
 */
export function FilterPills({
  filters,
  value,
  onChange,
  className,
}: {
  filters: FilterDef[]
  value: SearchFilterState
  onChange: (next: SearchFilterState) => void
  className?: string
}) {
  const t = useTranslations('Primitives.filters')
  const pills: ActivePill[] = filters.flatMap((def) =>
    (value.filters[def.id] ?? []).map((v) => ({
      filterId: def.id,
      value: v,
      // Fall back to the raw value if the option label isn't found (e.g. free-text).
      label: def.options.find((o) => o.value === v)?.label ?? v,
    })),
  )

  if (pills.length === 0) return null

  const removePill = ({ filterId, value: v }: ActivePill) => {
    const next = { ...value.filters }
    const remaining = (next[filterId] ?? []).filter((x) => x !== v)
    if (remaining.length) next[filterId] = remaining
    else delete next[filterId]
    onChange({ search: value.search, filters: next })
  }

  const clearAll = () => onChange({ search: value.search, filters: {} })

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {pills.map((pill) => (
        <Tag
          key={`${pill.filterId}:${pill.value}`}
          variant="secondary"
          onRemove={() => removePill(pill)}
          removeLabel={t('remove', { label: pill.label })}
        >
          {pill.label}
        </Tag>
      ))}
      <button
        type="button"
        onClick={clearAll}
        className="link-hover-underline text-muted-foreground hover:text-foreground text-copy-14 rounded-sm px-1 font-medium"
      >
        {t('clearAll')}
      </button>
    </div>
  )
}
