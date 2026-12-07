'use client'

import { useCallback, useRef, useState } from 'react'

import { type IconNode } from '@/lib/icons/lucide-icon-data'
import { cn } from '@/lib/utils'
import { MorphStateIcon } from '@/components/ui/morph-expand-icon'

type MorphButtonIconProps = {
  /** Icon displayed while the enclosing button is at rest. */
  icon: IconNode
  /** Icon displayed while the enclosing button is hovered or keyboard-focused. */
  activeIcon: IconNode
  size?: number
  className?: string
  /** Override motion preference detection for deterministic stories and tests. */
  prefersReducedMotion?: boolean
}

/**
 * Morphing icon for a parent `Button`, including buttons rendered with `asChild`.
 *
 * The icon owns only the interaction animation; the shared Button remains a
 * server-compatible primitive. Pointer and keyboard states are read from the
 * nearest `data-slot="button"`, so call sites do not need to duplicate event state.
 */
export function MorphButtonIcon({
  icon,
  activeIcon,
  size = 16,
  className,
  prefersReducedMotion,
}: MorphButtonIconProps) {
  const cleanupRef = useRef<(() => void) | null>(null)
  const [active, setActive] = useState(false)

  const hostRef = useCallback((node: HTMLSpanElement | null) => {
    cleanupRef.current?.()
    cleanupRef.current = null
    if (!node) return
    setActive(false)

    const button = node.closest<HTMLElement>('[data-slot="button"]')
    if (!button) return

    const isDisabled = () =>
      button.matches(':disabled') || button.getAttribute('aria-disabled') === 'true'
    const activate = () => setActive(!isDisabled())
    const deactivate = () => setActive(false)

    button.addEventListener('mouseenter', activate)
    button.addEventListener('mouseleave', deactivate)
    button.addEventListener('focusin', activate)
    button.addEventListener('focusout', deactivate)

    cleanupRef.current = () => {
      button.removeEventListener('mouseenter', activate)
      button.removeEventListener('mouseleave', deactivate)
      button.removeEventListener('focusin', activate)
      button.removeEventListener('focusout', deactivate)
    }
  }, [])

  return (
    <span ref={hostRef} data-slot="button-morph-icon" className="pointer-events-none inline-flex">
      <MorphStateIcon
        icon={active ? activeIcon : icon}
        size={size}
        className={cn('shrink-0', className)}
        prefersReducedMotion={prefersReducedMotion}
      />
    </span>
  )
}
