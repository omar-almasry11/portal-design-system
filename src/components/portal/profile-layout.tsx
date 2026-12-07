import { Children, Fragment, isValidElement, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { MASONRY_PIN_END, MasonryGrid } from './masonry-grid'

/** The nodes a list of children renders, with fragments opened and `false`/`null` left out. */
function renderableNodes(node: ReactNode): ReactNode[] {
  return Children.toArray(node).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? renderableNodes(child.props.children)
      : [child],
  )
}

export type ProfileLayoutProps = {
  /**
   * The profile's cards, in order: a progress or call-to-action card if the page has one, then
   * Profile Details, then updates and media, then the rest. The first starts the left column;
   * each one after it goes into whichever column is shorter.
   */
  children?: ReactNode
  /**
   * The contact rail, always at the top of the right column on `lg`: every contact card (contact
   * details, main contact, address and map, business hours) and short supporting cards such as
   * selling points.
   */
  aside?: ReactNode
  className?: string
}

/**
 * The body below `ProfileHero` on every profile page (`/partner-profile`, `/partners/<slug>`,
 * `/profile`, `/agency`), so contact details sit in the same place on every profile.
 *
 * From `lg` up there are two columns, the left two thirds and the right one third (at least
 * `18rem`). The `aside` cards start the right column and the first card starts the left one;
 * every card after that goes into whichever column is shorter, so a short contact card gets the
 * next card right under it instead of an empty space (`MasonryGrid`, with the rail pinned to the
 * right column). Pages never place a card in a column themselves.
 *
 * Below `lg`, or when one side has nothing to show, everything is one column: the cards first,
 * then the contact cards.
 */
export function ProfileLayout({ children, aside, className }: ProfileLayoutProps) {
  const main = renderableNodes(children)
  const rail = renderableNodes(aside)

  if (main.length === 0 && rail.length === 0) return null

  const mainCards = main.map((node, index) => (
    // A component that renders nothing leaves its wrapper empty; `empty:hidden` drops it.
    <div key={index} data-slot="profile-main-item" className="min-w-0 empty:hidden lg:col-start-1">
      {node}
    </div>
  ))

  if (main.length === 0 || rail.length === 0) {
    return (
      <div data-slot="profile-layout" className={cn('gap-grid grid min-w-0', className)}>
        {main.length > 0 ? (
          mainCards
        ) : (
          <div data-slot="profile-aside" className="space-y-grid min-w-0">
            {rail}
          </div>
        )}
      </div>
    )
  }

  return (
    <MasonryGrid
      data-slot="profile-layout"
      className={cn(
        'gap-grid grid min-w-0 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)] lg:items-start',
        className,
      )}
    >
      {mainCards}
      {/* Last in the document, so a phone and a screen reader reach it after the main cards. */}
      <div
        data-slot="profile-aside"
        {...MASONRY_PIN_END}
        className="space-y-grid min-w-0 lg:col-start-2 lg:row-start-1"
      >
        {rail}
      </div>
    </MasonryGrid>
  )
}
