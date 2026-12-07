'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { cva } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import { resolveActiveHref, type RouteTab } from '@/lib/route-tabs'

// Underline tab item. Active uses brand Bordeaux. The active item's border overlaps
// the nav's bottom divider (via `-mb-px`) as a single underline.
const tabItemVariants = cva(
  'relative -mb-px inline-flex items-center rounded-t-md border-b-4 px-3 pt-2 pb-3 text-copy-18 whitespace-nowrap transition-colors outline-none motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  {
    variants: {
      active: {
        true: 'border-brand-ink text-brand-ink font-semibold',
        false:
          'border-b-2 border-transparent text-foreground-secondary hover:border-border-hover hover:text-foreground focus-visible:border-action focus-visible:text-foreground',
      },
    },
    defaultVariants: { active: false },
  },
)

export type RouteTabsProps = {
  tabs: RouteTab[]
  /** Accessible name for the navigation landmark, e.g. the section title. */
  ariaLabel: string
  /**
   * Search params to carry across tab navigation, e.g. `['partner']` on a record
   * detail page so switching tabs stays on the same record. Params are appended to each
   * link's href; the tab's own `href` stays clean, so active-tab matching is unaffected.
   */
  preserveParams?: string[]
  className?: string
}

/**
 * Route-driven tab bar: a navigation landmark of links, one per tab, where each
 * tab is its own URL/page. The active tab is derived from the current pathname,
 * so the bar works purely from the URL and tabs are deep-linkable.
 *
 * This is deliberately a `<nav>` of links (with `aria-current="page"`), NOT the
 * ARIA tablist pattern: each tab navigates to a different route rather than
 * toggling a same-document panel, so link/landmark semantics are correct and
 * keyboard support is native.
 *
 * Render it inside a shared `layout.tsx` so it persists across tab navigation
 * while `{children}` (the per-tab Server Component page) swaps underneath.
 * For in-page, same-document tabs, use `@/components/ui/tabs` instead.
 */
function RouteTabsView({
  tabs,
  ariaLabel,
  className,
  activeHref,
  suffix,
  pending = false,
}: Omit<RouteTabsProps, 'preserveParams'> & {
  activeHref?: string | null
  suffix: string
  pending?: boolean
}) {
  return (
    <nav
      aria-label={ariaLabel}
      aria-busy={pending || undefined}
      className={cn('border-border min-w-0 border-b', className)}
    >
      <ul role="list" className="flex list-none flex-wrap gap-x-6 gap-y-6 px-1">
        {tabs.map((tab) => {
          const isActive = tab.href === activeHref
          return (
            <li key={tab.href}>
              {pending ? (
                <span className={tabItemVariants({ active: false })}>{tab.label}</span>
              ) : (
                <Link
                  href={`${tab.href}${suffix}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={tabItemVariants({ active: isActive })}
                >
                  {tab.label}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function RouteTabsWithoutSearchParams(props: RouteTabsProps) {
  const pathname = usePathname()
  const activeHref = resolveActiveHref(
    pathname,
    props.tabs.map((tab) => tab.href),
  )

  return <RouteTabsView {...props} activeHref={activeHref} suffix="" />
}

function RouteTabsWithSearchParams({ preserveParams = [], ...props }: RouteTabsProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeHref = resolveActiveHref(
    pathname,
    props.tabs.map((tab) => tab.href),
  )

  const carried = new URLSearchParams()
  for (const name of preserveParams) {
    const value = searchParams.get(name)
    if (value) carried.set(name, value)
  }
  const suffix = carried.size > 0 ? `?${carried}` : ''

  return <RouteTabsView {...props} activeHref={activeHref} suffix={suffix} />
}

export function RouteTabs(props: RouteTabsProps) {
  if (!props.preserveParams?.length) {
    return <RouteTabsWithoutSearchParams {...props} />
  }

  return (
    <Suspense fallback={<RouteTabsView {...props} suffix="" pending />}>
      <RouteTabsWithSearchParams {...props} />
    </Suspense>
  )
}

export { tabItemVariants }
export type { RouteTab }
