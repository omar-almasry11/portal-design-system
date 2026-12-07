'use client'

import { useEffect, useState, type RefObject } from 'react'

/** Matches `FormActionBar`'s `top-20` — the portal header height it clears. */
export const PORTAL_HEADER_OFFSET_PX = 80

/**
 * Measures the sticky `FormActionBar` and returns the pixel offset the section rail
 * and scroll-spy should clear: portal header + action bar height.
 */
export function useFormStickyOffset(actionBarRef: RefObject<HTMLElement | null>): number {
  const [offsetPx, setOffsetPx] = useState(PORTAL_HEADER_OFFSET_PX + 120)

  useEffect(() => {
    const bar = actionBarRef.current
    if (!bar) return

    const update = () => {
      setOffsetPx(PORTAL_HEADER_OFFSET_PX + bar.offsetHeight)
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [actionBarRef])

  return offsetPx
}
