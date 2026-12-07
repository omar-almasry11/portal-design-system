'use client'

import { useEffect, useRef } from 'react'
import { Circle, CircleAlert, type IconNode } from '@/lib/icons/lucide-icon-data'
import { MorphIcon } from 'morphicons/react'

import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'
import type { RailSectionState } from '@/lib/forms/types'

export type RailSection = {
  id: string
  title: string
  state: RailSectionState
  icon?: IconNode
}

/**
 * Sticky in-page navigation for a long form.
 *
 * The member can see every section at once and jump straight to one without opening
 * anything.
 *
 * Presentational and stateless — `activeId` is supplied by the parent (`EntityForm`
 * owns the IntersectionObserver) so this stays trivially testable.
 *
 * Inactive links show a Lucide circle. When a link becomes current, MorphIcon
 * morphs that circle into the section's icon with the snappy spring. With
 * `prefers-reduced-motion`, every link stays a circle (errors still use the alert
 * icon so the state is not conveyed by colour alone).
 */
export function FormSectionRail({
  sections,
  activeId,
  stickyTopPx,
  className,
}: {
  sections: RailSection[]
  activeId?: string
  /** Pixel offset from viewport top — portal header + sticky action bar. */
  stickyTopPx?: number
  className?: string
}) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const navRef = useRef<HTMLElement>(null)
  const topPx = stickyTopPx ?? 144

  useEffect(() => {
    const nav = navRef.current
    const current = nav?.querySelector<HTMLElement>('[aria-current="location"]')
    if (!nav || !current) return

    // A long rail owns its overflow so its top never slides underneath the sticky
    // action bar. Keep the active destination visible inside that local viewport.
    const itemTop = current.offsetTop
    const itemBottom = itemTop + current.offsetHeight
    if (itemTop < nav.scrollTop) nav.scrollTop = itemTop
    else if (itemBottom > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = itemBottom - nav.clientHeight
    }
  }, [activeId])

  return (
    <nav
      ref={navRef}
      aria-label="Form sections"
      // Clears the portal header plus the sticky `FormActionBar`. `EntityForm` measures
      // the bar and passes the live offset so the rail is not covered when the bar grows.
      // Constraining the rail to the remaining viewport is also required: browsers let a
      // tall sticky element slide past its top inset, which hid the first section links.
      className={cn(
        'sticky hidden self-start overflow-y-auto overscroll-contain pr-1 lg:block',
        className,
      )}
      style={{
        top: topPx,
        maxHeight: `calc(100dvh - ${topPx}px - 1rem)`,
      }}
    >
      <ul className="space-y-1">
        {sections.map((section) => {
          const isActive = section.id === activeId
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                // "location" rather than RouteTabs' "page": these anchors move within
                // the current document instead of navigating to another route.
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  // Match the sidebar's selected pair and neutral hover feedback.
                  'focus-visible:ring-focus-ring focus-visible:ring-offset-surface-canvas text-copy-14 flex items-center gap-2 rounded-md px-3 py-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                  isActive
                    ? 'bg-surface-selected text-foreground-selected font-semibold'
                    : 'text-sidebar-foreground hover:bg-surface-hover hover:text-foreground focus-visible:bg-surface-selected focus-visible:text-foreground-selected',
                )}
              >
                <SectionIcon
                  icon={section.icon}
                  state={section.state}
                  isActive={isActive}
                  prefersReducedMotion={prefersReducedMotion}
                />
                <span className="min-w-0 flex-1 truncate font-medium">{section.title}</span>
                {/* Error state must not rely on colour alone. */}
                {section.state === 'error' && <span className="sr-only">has errors</span>}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function SectionIcon({
  icon,
  state,
  isActive,
  prefersReducedMotion,
}: {
  icon?: IconNode
  state: RailSectionState
  isActive: boolean
  prefersReducedMotion: boolean
}) {
  const morphIcon =
    state === 'error' ? CircleAlert : prefersReducedMotion || !isActive || !icon ? Circle : icon

  return (
    <MorphIcon
      icon={morphIcon}
      spring="snappy"
      reducedMotion={prefersReducedMotion ? 'user' : 'never'}
      size={18}
      className={cn(
        'shrink-0',
        state === 'error'
          ? 'text-destructive-strong'
          : isActive
            ? 'text-action-ink'
            : 'text-muted-foreground',
      )}
    />
  )
}
