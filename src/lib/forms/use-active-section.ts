'use client'

import { useEffect, useState } from 'react'

export type PickActiveStrategy = 'first' | 'last'

/**
 * Choose which section the rail should mark as current.
 *
 * Extracted from the hook so the selection rule is testable without a DOM or an
 * IntersectionObserver: when several sections are on screen at once, the topmost in
 * declaration order wins by default, or the bottommost when `strategy` is `last`.
 */
export function pickActiveId(
  intersectingIds: string[],
  orderedIds: string[],
  strategy: PickActiveStrategy = 'first',
): string | undefined {
  if (strategy === 'last') {
    for (let index = orderedIds.length - 1; index >= 0; index--) {
      const id = orderedIds[index]
      if (id && intersectingIds.includes(id)) return id
    }
    return undefined
  }

  return orderedIds.find((id) => intersectingIds.includes(id))
}

export function isNearPageBottom(thresholdPx = 48): boolean {
  if (typeof window === 'undefined') return false
  return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - thresholdPx
}

/**
 * Tracks which form section is currently in view, for `FormSectionRail`'s `activeId`.
 *
 * Observes the elements whose ids are passed in. Re-subscribes when the id list
 * changes, which happens whenever the partner category changes the visible sections.
 */
export function useActiveSection(ids: string[], stickyOffsetPx = 144): string | undefined {
  const [activeId, setActiveId] = useState<string | undefined>(undefined)
  const key = ids.join(',')

  useEffect(() => {
    const orderedIds = key ? key.split(',') : []
    if (orderedIds.length === 0) return

    const intersecting = new Set<string>()

    const syncActiveId = () => {
      const intersectingIds = [...intersecting]
      const nearBottom = isNearPageBottom()

      const picked = nearBottom
        ? pickActiveId(intersectingIds, orderedIds, 'last')
        : pickActiveId(intersectingIds, orderedIds, 'first')

      if (picked) {
        setActiveId(picked)
        return
      }

      if (nearBottom) {
        setActiveId(orderedIds[orderedIds.length - 1])
        return
      }

      setActiveId(undefined)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) intersecting.add(entry.target.id)
          else intersecting.delete(entry.target.id)
        }
        syncActiveId()
      },
      // Bias toward the upper part of the viewport so the highlight matches what
      // the member is actually reading. The top inset clears both sticky bars; a
      // modest bottom inset still lets the last section register near page end.
      {
        rootMargin: `-${stickyOffsetPx}px 0px -25% 0px`,
        threshold: 0,
      },
    )

    for (const id of orderedIds) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }

    const onScroll = () => syncActiveId()
    window.addEventListener('scroll', onScroll, { passive: true })

    syncActiveId()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [key, stickyOffsetPx])

  return key ? activeId : undefined
}
