'use client'

import { useLayoutEffect, useRef, type HTMLAttributes, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

/** Put on a child to start it at the top of the last column, before any other card is placed. */
export const MASONRY_PIN_END = { 'data-masonry-pin': 'end' } as const

/** How many columns a card asks for: its `col-span-*` class, or the whole row for `col-span-full`. */
function spanOf(card: HTMLElement, columns: number) {
  const saved = card.style.gridColumn
  card.style.gridColumn = '' // Read the class's span, not the position set on the last pass.
  const { gridColumnStart: start, gridColumnEnd: end } = getComputedStyle(card)
  card.style.gridColumn = saved
  const span = end.startsWith('span')
    ? Number(end.slice(4))
    : end === '-1'
      ? columns
      : Number(end) - Number(start)
  return Number.isFinite(span) && span > 1 ? Math.min(span, columns) : 1
}

export type MasonryGridProps = HTMLAttributes<HTMLElement> & {
  /** `ul` or `ol` when the cards are a list (each child an `li`). */
  as?: 'div' | 'ul' | 'ol'
  /**
   * The cards, in reading order. Each one goes into whichever column is shortest at that point
   * (the leftmost on a tie); a card can take more columns with a `col-span-*` class.
   */
  children?: ReactNode
}

/**
 * The grid every grid of cards uses, so a short card never leaves an empty space under it: from
 * two columns up, each card goes into the column that is shortest at that point, the way the
 * cards of a masonry wall do. Cards of the same height come out in
 * plain rows, exactly as a CSS grid would place them.
 *
 * The columns, the gap and any spans are the grid's own classes (`grid-cols-*`, `gap-grid`,
 * `col-span-*`), responsive or container-query ones included: this only decides where each card
 * goes. Only the browser knows how tall each card is, so the server sends the plain grid and this
 * moves the cards once it has measured them, and again whenever a card or the page changes size.
 * The cards stay in the same place in the document, so nothing is re-mounted and the reading order
 * is the same at every width.
 *
 * It leaves the plain grid alone when everything fits in one row (cards side by side keep the
 * same height) or when there is only one column.
 */
export function MasonryGrid({ as = 'div', className, children, ...props }: MasonryGridProps) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const grid = ref.current
    // Without ResizeObserver (an old browser, a test's DOM) the plain grid stays.
    if (!grid || typeof ResizeObserver === 'undefined') return
    const cards = () => Array.from(grid.children) as HTMLElement[]
    let frame = 0

    const clear = () => {
      grid.style.rowGap = ''
      grid.style.gridAutoRows = ''
      grid.style.alignItems = ''
      for (const card of cards()) {
        card.style.gridColumn = ''
        card.style.gridRow = ''
        card.style.height = ''
      }
    }

    const place = () => {
      frame = 0
      const style = getComputedStyle(grid)
      const columns =
        style.gridTemplateColumns === 'none'
          ? 1
          : style.gridTemplateColumns.split(' ').filter(Boolean).length
      const all = cards()
      const spans = all.map((card) => spanOf(card, columns))
      if (columns < 2 || spans.reduce((sum, span) => sum + span, 0) <= columns) return clear()

      // One-pixel rows: a card spans as many rows as it is tall, and the gap is added by hand.
      const gap = parseFloat(style.columnGap) || 0
      const bottoms = Array<number>(columns).fill(0)
      grid.style.alignItems = 'start'
      // A card's own height, not its grid area's: an `h-full` card would otherwise keep the height
      // of the row the plain grid gave it.
      for (const card of all) card.style.height = 'auto'

      const put = (card: HTMLElement, span: number, start: number) => {
        const height = Math.ceil(card.getBoundingClientRect().height)
        if (height === 0) return // A card that renders nothing (`empty:hidden`).
        const top = Math.max(...bottoms.slice(start, start + span))
        card.style.gridColumn = `${start + 1} / span ${span}`
        card.style.gridRow = `${top + 1} / span ${height}`
        bottoms.fill(top + height + gap, start, start + span)
      }

      const pinned = all.filter((card) => card.dataset.masonryPin === 'end')
      pinned.forEach((card) => {
        const span = spans[all.indexOf(card)] ?? 1
        put(card, span, columns - span)
      })
      all.forEach((card, index) => {
        if (pinned.includes(card)) return
        const span = spans[index] ?? 1
        // The start whose columns are free highest up, the leftmost on a tie.
        let best = 0
        let bestTop = Infinity
        for (let start = 0; start + span <= columns; start++) {
          const top = Math.max(...bottoms.slice(start, start + span))
          if (top < bestTop) [best, bestTop] = [start, top]
        }
        put(card, span, best)
      })

      grid.style.rowGap = '0px'
      grid.style.gridAutoRows = '1px'
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place)
    }

    // A moved card can change width and so height; measuring again settles, because where a card
    // goes depends only on the cards before it.
    const resized = new ResizeObserver(schedule)
    const watch = () => {
      resized.disconnect()
      resized.observe(grid)
      for (const card of cards()) resized.observe(card)
    }
    // A refreshed list can add or remove a card.
    const changed = new MutationObserver(() => {
      watch()
      schedule()
    })

    place()
    watch()
    changed.observe(grid, { childList: true })

    return () => {
      cancelAnimationFrame(frame)
      resized.disconnect()
      changed.disconnect()
      clear()
    }
  }, [])

  // A `ul` or `ol` takes the same props and ref as a `div` here.
  const Grid = as as 'div'
  return (
    <Grid ref={ref} data-slot="masonry-grid" {...props} className={cn('grid', className)}>
      {children}
    </Grid>
  )
}
