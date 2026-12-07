import { expect } from 'storybook/test'

/**
 * What every Tokens reference story checks: it lists exactly the tokens `theme.css` declares, and
 * each one says what it is for. A token added to the theme without a description fails here, so
 * the reference stays the full picture.
 */
export function expectTokensDescribed(canvasElement: HTMLElement, declared: string[]) {
  const rows = [...canvasElement.querySelectorAll<HTMLElement>('tr[data-token]')]
  // Guards the guard: a bad parse of the token file would make the checks below pass vacuously.
  expect(declared.length, 'no tokens were read from theme.css').toBeGreaterThan(0)
  expect(rows.map((row) => row.dataset.token).sort(), 'tokens listed on the page').toEqual(
    [...declared].sort(),
  )
  expect(
    rows
      .filter((row) => row.querySelector('[data-description="missing"]'))
      .map((row) => row.dataset.token),
    'tokens with no description',
  ).toEqual([])
}
