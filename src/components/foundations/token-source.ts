// The token file's own source. The reference pages read every name and value from it, so a
// table cannot drift from `theme.css`: it has no copy of the tokens of its own.
import type { CSSProperties } from 'react'

import themeSource from '../../../tokens/theme.css?raw'

export type Declarations = Map<string, string>

const withoutComments = themeSource.replace(/\/\*[\s\S]*?\*\//g, '')

/** The declarations of one top-level block (`:root`, `.dark`, `@theme inline`), in file order. */
function block(selector: string): Declarations {
  const start = withoutComments.indexOf(`${selector} {`)
  const end = withoutComments.indexOf('\n}', start)
  const body = start === -1 || end === -1 ? '' : withoutComments.slice(start, end)
  const found: Declarations = new Map()
  for (const match of body.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    const [, name, value] = match
    if (name && value) found.set(name, value.replace(/\s+/g, ' ').trim())
  }
  return found
}

/** Runtime variables in the light theme: palette values, colour roles, fonts, elevation, motion. */
export const lightTokens = block(':root')
/**
 * Every light value as inline custom properties: put on an element, it makes that element a
 * light scope whatever the page's theme, the way the `dark` class makes a dark one. The pages use
 * it where a light sample sits beside a dark one, so the pair still reads when Storybook's
 * toolbar is set to Dark.
 */
export const lightScope = Object.fromEntries(
  [...lightTokens].map(([name, value]) => [`--${name}`, value]),
) as CSSProperties
/** The roles the dark theme gives another value. */
export const darkTokens = block('.dark')
/** The names Tailwind turns into classes: `color-*`, `text-*`, `spacing-*`, `radius-*`, … */
export const themeTokens = block('@theme inline')

/**
 * A value as the token file writes it, with each reference shown as the token it points at:
 * `var(--palette-bordeaux)` reads `{palette.bordeaux}`, and `var(--action)` reads `{action}`.
 */
export function reference(value: string | undefined): string {
  if (!value) return ''
  return value
    .replace(/var\(--palette-([a-z0-9-]+)\)/g, '{palette.$1}')
    .replace(/var\(--([a-z0-9-]+)\)/g, '{$1}')
}

/** Theme-block names that start with `prefix-`, without the prefix, in file order. */
export function themeNames(prefix: string): string[] {
  return [...themeTokens.keys()]
    .filter((name) => name.startsWith(`${prefix}-`))
    .map((name) => name.slice(prefix.length + 1))
}

/** The roles, in each theme, whose value points straight at one palette colour. */
export function rolesUsing(palette: string): { light: string[]; dark: string[] } {
  const pointsAt = (tokens: Declarations) =>
    [...tokens]
      // `docs-*` and `story-*` style this Storybook, not the application.
      .filter(([name]) => !/^(palette|docs|story)-/.test(name))
      .filter(([, value]) => value === `var(--palette-${palette})`)
      .map(([name]) => name)
  return { light: pointsAt(lightTokens), dark: pointsAt(darkTokens) }
}
