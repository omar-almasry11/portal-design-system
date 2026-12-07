'use client'

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

function lineHeightPx(el: HTMLElement): number {
  const computed = getComputedStyle(el)
  const parsed = parseFloat(computed.lineHeight)
  if (Number.isFinite(parsed)) return parsed
  return parseFloat(computed.fontSize) * 1.5
}

/**
 * Collapses long copy to a few lines with View more / View less.
 * Uses max-height (not line-clamp) so nested rich-text blocks clamp reliably.
 */
export function ExpandableText({
  children,
  lines = 3,
  className,
  ellipsisBeforeToggle = false,
}: {
  children: ReactNode
  lines?: number
  className?: string
  /** When collapsed, show an inline ".... View more" at the truncation point. */
  ellipsisBeforeToggle?: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) return

    const measure = () => {
      if (expanded) {
        el.style.maxHeight = ''
        el.style.overflow = ''
        return
      }

      const maxHeight = lines * lineHeightPx(el)
      el.style.maxHeight = `${maxHeight}px`
      el.style.overflow = 'hidden'
      setOverflows(el.scrollHeight > maxHeight + 1)
    }

    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [children, expanded, lines])

  const showToggle = overflows || expanded
  const showInlineTruncation = ellipsisBeforeToggle && !expanded && overflows
  const showBelowToggle = showToggle && (expanded || !ellipsisBeforeToggle)

  return (
    <div className={cn('min-w-0', className)}>
      <div className={cn(showInlineTruncation && 'relative')}>
        <div ref={contentRef}>{children}</div>
        {showInlineTruncation && (
          <div className="from-card via-card/95 absolute inset-x-0 bottom-0 flex items-baseline justify-end bg-linear-to-l from-40% to-transparent pl-10">
            <span className="text-copy-14">
              <span aria-hidden>.... </span>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded(true)}
                className="text-link link-hover-underline font-medium"
              >
                View more
              </button>
            </span>
          </div>
        )}
      </div>
      {showBelowToggle && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
          className="text-link link-hover-underline text-copy-14 mt-1 font-medium"
        >
          {expanded ? 'View less' : 'View more'}
        </button>
      )}
    </div>
  )
}
