import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

import { cn } from '@/lib/utils'

const measureClass = {
  wide: 'max-w-wide',
  content: 'max-w-content',
  reading: 'max-w-reading',
} as const

export type PageShellMeasure = keyof typeof measureClass

type PageShellProps<T extends ElementType = 'div'> = {
  children: ReactNode
  /** Content width role. Defaults to the portal directory/dashboard measure. */
  measure?: PageShellMeasure
  className?: string
  as?: T
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>

/**
 * Shared route shell: page gutters, asymmetric block padding, and a content measure.
 *
 * Use inside `(portal)` `<main>` (or as the outer wrapper of a segment layout). Prefer this
 * over repeating `px-page-inline` / `max-w-*` on every page. Top padding uses
 * `pt-page-block-start` (same scale as `page-block`); bottom keeps `pb-page-block`.
 */
export function PageShell<T extends ElementType = 'div'>({
  children,
  measure = 'wide',
  className,
  as,
  ...props
}: PageShellProps<T>) {
  const Comp = as ?? 'div'

  return (
    <Comp
      className={cn(
        measureClass[measure],
        'px-page-inline pt-page-block-start pb-page-block mx-auto w-full min-w-0',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}
