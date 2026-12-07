/**
 * The rule every media grid follows: **no empty spot at the end.** When the last row is not
 * full, its items stretch to fill it, and keep the row's height (a wider tile crops a little
 * more of its photo instead of growing taller).
 *
 * The grids are 12 columns wide, so every share of a row is a whole number of columns: a row of
 * 2, 3 or 4 items, and a last row of 1, 2 or 3, all divide 12.
 */

/** How an item sits in its row: columns out of 12, and its width-to-height ratio. */
export type RowTile = { span: 3 | 4 | 6 | 12; ratio: '1/1' | '3/2' | '2/1' | '3/1' | '4/1' | '4/3' }

/** Rows of `columns` square tiles (2, 3 or 4), the last row stretched to fill: one tile each. */
export function fillRows(count: number, columns: 2 | 3 | 4): RowTile[] {
  const rest = count % columns
  const full: RowTile = { span: SPAN[columns], ratio: '1/1' }
  return Array.from({ length: count }, (_, index) =>
    rest > 0 && index >= count - rest ? stretched(columns, rest) : full,
  )
}

const SPAN = { 1: 12, 2: 6, 3: 4, 4: 3 } as const

/**
 * A tile of a last row with `rest` items in a grid of `columns`: `rest` tiles share the row, and
 * each is `columns / rest` squares wide at the same height.
 */
function stretched(columns: 2 | 3 | 4, rest: number): RowTile {
  const span = SPAN[rest as 1 | 2 | 3]
  const ratio = STRETCHED_RATIO[`${columns}:${rest}`]
  return { span, ratio: ratio ?? '1/1' }
}

const STRETCHED_RATIO: Record<string, RowTile['ratio']> = {
  '2:1': '2/1',
  '3:1': '3/1',
  '3:2': '3/2',
  '4:1': '4/1',
  '4:2': '2/1',
  '4:3': '4/3',
}

/** In a two-column row of videos, an odd last video takes the whole row. */
export function spansFullRow(index: number, count: number): boolean {
  return count % 2 === 1 && index === count - 1
}
