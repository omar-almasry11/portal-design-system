'use client'

import { Suspense } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ChevronDown } from 'lucide-react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type SearchParamOption = { value: string; label: string }

type SearchParamSelectProps = {
  /** The query-string key the selection is written to, e.g. `partner` → `?partner=<value>`. */
  param: string
  options: SearchParamOption[]
  ariaLabel: string
}

function SearchParamSelectFallback({ options }: { options: SearchParamOption[] }) {
  const option = options[0]
  if (!option) return null

  return (
    <div
      aria-hidden="true"
      className="border-input bg-card text-foreground text-copy-14 flex h-9 w-full max-w-full min-w-0 items-center justify-between gap-2 rounded-md border px-3 shadow-xs md:w-72"
    >
      <span className="truncate">{option.label}</span>
      <ChevronDown className="text-muted-foreground size-4 shrink-0 opacity-50" />
    </div>
  )
}

/**
 * Picks which record a page renders by writing it to one search param, so the selection is
 * deep-linkable and switching is a plain navigation rather than client state.
 *
 * A Client Component because layouts don't receive `searchParams` (the current selection comes
 * from `useSearchParams`) and the change handler navigates. It keeps the current pathname, so
 * switching from a sub-route stays on that sub-route.
 */
export function SearchParamSelect({ param, options, ariaLabel }: SearchParamSelectProps) {
  if (options.length === 0) return null

  return (
    <Suspense fallback={<SearchParamSelectFallback options={options} />}>
      <SearchParamSelectWithSearchParams param={param} options={options} ariaLabel={ariaLabel} />
    </Suspense>
  )
}

function SearchParamSelectWithSearchParams({ param, options, ariaLabel }: SearchParamSelectProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // No param means the server fell back to the first record — reflect that here rather than
  // showing an empty trigger.
  const selected = searchParams.get(param) ?? options[0]?.value

  return (
    <Select
      value={selected}
      onValueChange={(value) => {
        router.push(`${pathname}?${param}=${encodeURIComponent(value)}`)
      }}
    >
      <SelectTrigger className="bg-card w-full max-w-full min-w-0 md:w-72" aria-label={ariaLabel}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
