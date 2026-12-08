import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import {
  INK_SURFACE,
  PRIMITIVE_GROUPS,
  TOKEN_GROUPS,
  UTILITIES_BY_KIND,
  type ColorToken,
} from '@/components/foundations/color-roles'
import {
  darkTokens,
  lightTokens,
  reference,
  rolesUsing,
  themeNames,
  themeTokens,
  lightScope,
} from '@/components/foundations/token-source'
import { TYPE_ROLES } from '@/components/foundations/type-roles'

/*
 * Token reference tables for the documentation pages: a sample, the token's name, the CSS
 * variable and Tailwind classes that apply it (each copied with a click), its value and what it
 * is for. Names and values are read from `theme.css` (`token-source.ts`); only the descriptions
 * are written here, and the Tokens stories fail when a token has none.
 *
 * Styled by the `ds-*` rules in `.storybook/preview.css`, on the documentation's own tokens, so
 * a table is never mistaken for an application component.
 */

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    // The clipboard API is refused in some embedded frames: fall back to a selection copy.
    const field = document.createElement('textarea')
    field.value = value
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    document.execCommand('copy')
    field.remove()
  }
}

/** Where the tip sits: under the chip and centred on it, or above it at the foot of the window. */
type TipPlace = { left: number; top: number; above: boolean }

const TIP_GAP = 6
const TIP_ROOM = 44

/**
 * A token name, variable or class. Hover or focus underlines it and shows a tip, "Copy … to
 * clipboard"; a click copies it and the tip reads "Copied".
 */
export function CopyCode({ value }: { value: string }) {
  const chip = useRef<HTMLButtonElement>(null)
  const [place, setPlace] = useState<TipPlace | null>(null)
  const [copied, setCopied] = useState(false)

  const show = () => {
    const box = chip.current?.getBoundingClientRect()
    if (!box) return
    const above = box.bottom + TIP_ROOM > window.innerHeight
    setPlace({
      left: box.left + box.width / 2,
      top: above ? box.top - TIP_GAP : box.bottom + TIP_GAP,
      above,
    })
  }
  const hide = () => {
    setPlace(null)
    setCopied(false)
  }

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  // The tip is placed against the window, so it must not stay behind when the page scrolls.
  const open = place !== null
  useEffect(() => {
    if (!open) return
    const close = () => setPlace(null)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  return (
    <button
      ref={chip}
      type="button"
      className="ds-copy"
      aria-label={`Copy ${value} to clipboard`}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(event) => {
        if (event.key === 'Escape') hide()
      }}
      onClick={() => {
        // Not awaited: a frame without clipboard permission can leave the promise pending.
        void copyText(value)
        show()
        setCopied(true)
      }}
    >
      <code>{value}</code>
      <span className="ds-visually-hidden" role="status">
        {copied ? `Copied ${value}` : ''}
      </span>
      {place &&
        // In the body, so a scrolling table never clips it.
        createPortal(
          <span
            className="ds-copy-tip"
            data-above={place.above ? '' : undefined}
            style={{ left: place.left, top: place.top }}
            aria-hidden="true"
          >
            {copied ? 'Copied' : `Copy ${value} to clipboard`}
          </span>,
          document.body,
        )}
    </button>
  )
}

export type TokenRow = {
  /** The token's name, as the design system calls it. */
  token: string
  /** A plain name shown in place of the copyable token, for a value with no token name of its own. */
  title?: string
  sample: ReactNode
  /** Runtime CSS variable, where the token has one. */
  cssVar?: string
  /** Tailwind classes that apply the token. */
  classes: string[]
  value: ReactNode
  description?: string
}

type TokenTableProps = {
  /** Names the table for assistive technology; not drawn. */
  caption: string
  rows: TokenRow[]
  /** Leave a column out when no row in the table has it. */
  hide?: Array<'cssVar' | 'classes' | 'description'>
}

export function TokenTable({ caption, rows, hide = [] }: TokenTableProps) {
  const shows = (column: 'cssVar' | 'classes' | 'description') => !hide.includes(column)
  return (
    <div className="sb-unstyled ds-token-scroll">
      <table className="ds-token-table">
        <caption className="ds-visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Sample</th>
            <th scope="col">{shows('cssVar') ? 'Token and CSS variable' : 'Token'}</th>
            {shows('classes') && <th scope="col">Tailwind class</th>}
            <th scope="col">Value</th>
            {shows('description') && <th scope="col">Use it for</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.token} data-token={row.token}>
              <td>{row.sample}</td>
              <th scope="row">
                <span className="ds-copy-list">
                  {row.title ? (
                    <span className="ds-token-title">{row.title}</span>
                  ) : (
                    <CopyCode value={row.token} />
                  )}
                  {shows('cssVar') && row.cssVar && <CopyCode value={row.cssVar} />}
                </span>
              </th>
              {shows('classes') && (
                <td>
                  <span className="ds-copy-list">
                    {row.classes.map((name) => (
                      <CopyCode key={name} value={name} />
                    ))}
                  </span>
                </td>
              )}
              <td className="ds-token-value">{row.value}</td>
              {shows('description') && (
                <td
                  className="ds-token-description"
                  data-description={row.description ? '' : 'missing'}
                >
                  {row.description}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------------------------------------------ Colour */

const COLOR_TOKENS = new Map(
  TOKEN_GROUPS.flatMap((group) => group.tokens.map((token) => [token.name, token] as const)),
)

/** The colour a role paints, in the theme of the element it sits in. */
function swatchStyle(token: ColorToken): CSSProperties {
  const own = `var(--${token.name})`
  if (token.kind === 'ink' || token.kind === 'disabled') {
    return { background: `var(--${INK_SURFACE.get(token.name) ?? 'background'})`, color: own }
  }
  if (token.kind === 'line') {
    return { background: 'var(--surface-raised)', borderColor: own, borderWidth: 2 }
  }
  return { background: own, color: token.pairedWith ? `var(--${token.pairedWith})` : undefined }
}

/** The role in a light scope and in a `.dark` scope, whatever the page's theme. */
function ColorSample({ token }: { token: ColorToken }) {
  const text = token.kind === 'ink' || token.kind === 'disabled' || token.pairedWith ? 'Aa' : ''
  return (
    <span className="ds-sample-pair" aria-hidden="true">
      <span className="ds-sample-scope ds-scope-light" style={lightScope}>
        <span className="ds-sample" style={swatchStyle(token)}>
          {text}
        </span>
      </span>
      <span className="dark ds-sample-scope">
        <span className="ds-sample" style={swatchStyle(token)}>
          {text}
        </span>
      </span>
    </span>
  )
}

function ThemeValues({ name }: { name: string }) {
  const light = reference(lightTokens.get(name))
  const dark = reference(darkTokens.get(name))
  return (
    <dl className="ds-theme-values">
      <div>
        <dt>Light</dt>
        <dd>{light}</dd>
      </div>
      <div>
        <dt>Dark</dt>
        <dd>{dark && dark !== light ? dark : 'Same as light'}</dd>
      </div>
    </dl>
  )
}

function colorRow(token: ColorToken): TokenRow {
  return {
    token: token.name,
    sample: <ColorSample token={token} />,
    cssVar: `--${token.name}`,
    classes: UTILITIES_BY_KIND[token.kind].map((prefix) => `${prefix}${token.name}`),
    value: <ThemeValues name={token.name} />,
    // Role notes quote other roles in backticks; a table cell shows them as plain names.
    description: token.usage.replaceAll('`', ''),
  }
}

/** Colour roles by name, in the order given. An unknown name is a mistake on the page. */
export function ColorTokenTable({ caption, names }: { caption: string; names: string[] }) {
  const rows = names.map((name) => {
    const token = COLOR_TOKENS.get(name)
    if (!token) throw new Error(`"${name}" is not a colour role in color-roles.ts`)
    return colorRow(token)
  })
  return <TokenTable caption={caption} rows={rows} />
}

export type ColorProperty = 'background' | 'text' | 'border'

const KINDS_BY_PROPERTY: Record<ColorProperty, ColorToken['kind'][]> = {
  background: ['surface', 'fill'],
  text: ['ink', 'disabled'],
  border: ['line'],
}

/** Every colour role applied to one CSS property, under the groups of `color-roles.ts`. */
export function colorGroupsFor(property: ColorProperty) {
  return TOKEN_GROUPS.map((group) => ({
    title: group.title,
    description: group.description,
    names: group.tokens
      .filter((token) => KINDS_BY_PROPERTY[property].includes(token.kind))
      .map((token) => token.name),
  })).filter((group) => group.names.length > 0)
}

/* ----------------------------------------------------------------- Palette */

/** Where the 2026 brand guidelines allow each colour (brand palette). */
const BRAND_USAGE: Record<string, { tier: string; usage: string }> = {
  bordeaux: { tier: 'Primary 1', usage: 'Backgrounds, typography, logos' },
  tangerine: { tier: 'Primary 2', usage: 'Backgrounds, typography, logos' },
  ocean: { tier: 'Primary 3', usage: 'Backgrounds, typography, logos' },
  'night-sky': { tier: 'Secondary 1', usage: 'Backgrounds, typography' },
  sand: { tier: 'Secondary 2', usage: 'Backgrounds; typography on dark backgrounds' },
  sky: { tier: 'Secondary 3', usage: 'Backgrounds' },
  indigo: { tier: 'Tertiary 1', usage: 'Typography and logo against Night Sky' },
}

/** Why each product derivative exists. */
const DERIVATIVE_USAGE: Record<string, string> = {
  'tangerine-deep':
    'Tangerine deepened until white button text clears 4.5:1. The action fill in light.',
  'tangerine-deeper': 'One step deeper: the hovered action.',
  'tangerine-deepest': 'Two steps deeper: the pressed action.',
  'ocean-deep': 'Hovered Ocean.',
  'ocean-deeper': 'Pressed Ocean.',
  'ocean-bright': 'Lighter Ocean, so link text clears 4.5:1 on a dark card.',
  'bordeaux-soft': 'A Bordeaux wash for quiet brand surfaces and the pressed neutral state.',
  'tangerine-soft': 'A Tangerine wash for open and selected items.',
  'surface-muted': 'A warm off-white for quiet grouping.',
  'neutral-1': 'Supporting text.',
  'neutral-2': 'Inactive text.',
  'neutral-3': 'Inactive fills and dividers.',
  'neutral-border': 'The default component boundary.',
  'neutral-border-hover': 'The hovered component boundary.',
  success: 'Success green, as a fill in dark.',
  'success-strong': 'Success green deep enough for text and white-on-fill in light.',
  danger: 'Error red, as a pressed fill in dark.',
  'danger-strong': 'Error red deep enough for text and white-on-fill in light.',
}

function paletteTitle(name: string) {
  return name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function RoleList({ label, roles }: { label: string; roles: string[] }) {
  if (roles.length === 0) return null
  return (
    <div>
      <dt>{label}</dt>
      <dd>{roles.join(', ')}</dd>
    </div>
  )
}

/** Palette colours: the raw values. They have no class, so the table has no class column. */
export function PaletteTable({ group }: { group: 'brand' | 'derivatives' }) {
  const source = PRIMITIVE_GROUPS[group === 'brand' ? 0 : 1]
  const rows = source.names.map((name): TokenRow => {
    const roles = rolesUsing(name)
    const brand = BRAND_USAGE[name]
    return {
      token: `palette-${name}`,
      title: brand ? `${paletteTitle(name)} · ${brand.tier}` : paletteTitle(name),
      sample: (
        <span className="ds-sample-pair" aria-hidden="true">
          <span className="ds-sample" style={{ background: `var(--palette-${name})` }} />
        </span>
      ),
      cssVar: `--palette-${name}`,
      classes: [],
      value: (
        <>
          <span className="ds-token-hex">{lightTokens.get(`palette-${name}`)}</span>
          <dl className="ds-theme-values">
            <RoleList label="Light roles" roles={roles.light} />
            <RoleList label="Dark roles" roles={roles.dark} />
          </dl>
        </>
      ),
      description: brand ? brand.usage : DERIVATIVE_USAGE[name],
    }
  })
  return <TokenTable caption={source.title} rows={rows} hide={['classes']} />
}

/* -------------------------------------------------------------- Typography */

const FAMILY_BY_ROLE = (name: string) =>
  name.startsWith('heading')
    ? { label: 'Larken (display)', variable: 'var(--font-family-display)' }
    : name.endsWith('mono')
      ? { label: 'System mono', variable: 'var(--font-family-mono)' }
      : { label: 'Inter (body)', variable: 'var(--font-family-body)' }

function px(rem: string | undefined) {
  const match = rem?.match(/^([\d.]+)rem$/)
  return match ? `${rem} (${Number(match[1]) * 16}px)` : (rem ?? '')
}

export function typeRows(): TokenRow[] {
  const usage = new Map(TYPE_ROLES.map((role) => [role.name, role.usage]))
  return themeNames('text')
    .filter((name) => !name.includes('--'))
    .map((name): TokenRow => {
      const part = (suffix: string) => themeTokens.get(`text-${name}${suffix}`)
      const family = FAMILY_BY_ROLE(name)
      return {
        token: name,
        sample: (
          <span
            className="ds-type-sample"
            aria-hidden="true"
            style={{
              fontFamily: family.variable,
              fontSize: part(''),
              lineHeight: part('--line-height'),
              letterSpacing: part('--letter-spacing'),
              fontWeight: part('--font-weight'),
            }}
          >
            Aa
          </span>
        ),
        classes: [`text-${name}`],
        value: (
          <dl className="ds-theme-values">
            <div>
              <dt>Family</dt>
              <dd>{family.label}</dd>
            </div>
            <div>
              <dt>Size</dt>
              <dd>{px(part(''))}</dd>
            </div>
            <div>
              <dt>Line height</dt>
              <dd>{px(part('--line-height'))}</dd>
            </div>
            <div>
              <dt>Tracking</dt>
              <dd>{part('--letter-spacing')}</dd>
            </div>
            <div>
              <dt>Weight</dt>
              <dd>{part('--font-weight')}</dd>
            </div>
          </dl>
        ),
        description: usage.get(name),
      }
    })
}

/* ----------------------------------------------------- Spacing and measure */

type SizeNote = { classes: string[]; description: string }

export const SPACING_NOTES: Record<string, SizeNote> = {
  grid: { classes: ['gap-grid'], description: 'The gap between cards in a grid.' },
  heading: {
    classes: ['mb-heading'],
    description: 'The space between a heading and the content it introduces.',
  },
  section: {
    classes: ['gap-section', 'space-y-section'],
    description:
      "The space between sections stacked in a page column, and between a card's header, content and footer.",
  },
  card: { classes: ['p-card'], description: 'Padding of a standard card.' },
  'card-compact': {
    classes: ['p-card-compact'],
    description: 'Padding of a compact card or a card laid over an image.',
  },
  'card-snug': {
    classes: ['p-card-snug'],
    description: 'Padding of a secondary surface inside a card.',
  },
  'page-inline': {
    classes: ['px-page-inline'],
    description: 'The page gutter. It grows gently with the viewport, without a breakpoint.',
  },
  'page-block': {
    classes: ['pb-page-block', 'py-page-block'],
    description: 'Bottom padding of a route shell.',
  },
  'page-block-start': {
    classes: ['pt-page-block-start'],
    description: 'Top padding of a route shell. Same scale as page-block.',
  },
  'logo-wordmark-min': {
    classes: ['min-w-logo-wordmark-min'],
    description: 'The smallest width the wordmark may be drawn at.',
  },
  'logo-wordmark': {
    classes: ['w-logo-wordmark'],
    description: 'The wordmark in the sidebar and the mobile header.',
  },
  'logo-mark': { classes: ['h-logo-mark'], description: 'The mark on its own, in compact chrome.' },
  'logo-monogram': { classes: ['h-logo-monogram'], description: 'The monogram.' },
}

export const MEASURE_NOTES: Record<string, SizeNote> = {
  reading: {
    classes: ['max-w-reading'],
    description: 'Long-form prose, policies and focused explanatory content.',
  },
  content: {
    classes: ['max-w-content'],
    description: 'Dense detail views, forms and standard information pages.',
  },
  wide: {
    classes: ['max-w-wide'],
    description: 'Directories, dashboards and pages that need a secondary rail.',
  },
  'card-measure': {
    classes: ['max-w-card-measure'],
    description: "The longest line of text inside a card or banner, whatever the card's width.",
  },
}

function sizeRows(prefix: 'spacing' | 'container', notes: Record<string, SizeNote>): TokenRow[] {
  return themeNames(prefix).map((name): TokenRow => {
    const value = themeTokens.get(`${prefix}-${name}`) ?? ''
    return {
      token: name,
      sample:
        prefix === 'spacing' ? (
          <span className="ds-space-sample" aria-hidden="true" style={{ width: value }} />
        ) : null,
      classes: notes[name]?.classes ?? [],
      value: px(value),
      description: notes[name]?.description,
    }
  })
}

export const spacingRows = () => sizeRows('spacing', SPACING_NOTES)
export const measureRows = () => sizeRows('container', MEASURE_NOTES)

/* ------------------------------------------------- Radius, shadow, motion */

export const RADIUS_NOTES: Record<string, string> = {
  sm: 'Rows inside a menu or list: menu items, select options, search results.',
  md: 'Inputs and the small floating layers: popovers, tooltips, hover cards.',
  lg: 'The base radius: dialogs, and panels and tiles inside a card.',
  xl: 'Cards, banners and other large containers.',
}

export function radiusRows(): TokenRow[] {
  return themeNames('radius').map((name): TokenRow => {
    const value = themeTokens.get(`radius-${name}`) ?? ''
    const base = Number(lightTokens.get('radius')?.match(/^([\d.]+)rem$/)?.[1] ?? 0) * 16
    const offset = Number(
      value
        .match(/([+-]) (\d+)px/)
        ?.slice(1)
        .join('') ?? 0,
    )
    return {
      token: `radius-${name}`,
      sample: (
        <span className="ds-radius-sample" aria-hidden="true" style={{ borderRadius: value }} />
      ),
      classes: [`rounded-${name}`],
      value: `${reference(value)} = ${base + offset}px`,
      description: RADIUS_NOTES[name],
    }
  })
}

export const SHADOW_NOTES: Record<string, string> = {
  xs: 'A hairline of lift: inputs and quiet controls.',
  sm: 'The selected tab and the slider thumb.',
  md: 'The sticky header and the search results panel.',
  lg: 'Menus, popovers, select lists and hover cards.',
  xl: 'Sheets (side panels).',
  '2xl': 'Dialogs, the highest layer.',
  card: 'A card at rest.',
  'card-hover': 'A card that can be opened, on hover.',
}

export function shadowRows(): TokenRow[] {
  return themeNames('shadow').map((name): TokenRow => {
    const value = themeTokens.get(`shadow-${name}`) ?? ''
    const variable = value.match(/^var\((--[a-z0-9-]+)\)$/)?.[1]
    return {
      token: `shadow-${name}`,
      sample: (
        <span className="ds-shadow-stage" aria-hidden="true">
          <span className="ds-shadow-sample" style={{ boxShadow: value }} />
        </span>
      ),
      cssVar: variable,
      classes: [`shadow-${name}`],
      value: reference(value),
      description: SHADOW_NOTES[name],
    }
  })
}

export const MOTION_NOTES: Record<string, string> = {
  'motion-feedback-duration':
    'How long a hover, press or focus change takes. Every transition utility uses it by default.',
  'motion-feedback-easing':
    'The curve of that change: fast at first, then settling. Every transition utility uses it by default.',
}

export function motionRows(): TokenRow[] {
  return Object.keys(MOTION_NOTES).map((name): TokenRow => ({
    token: name,
    sample: <span className="ds-motion-sample" aria-hidden="true" />,
    cssVar: `--${name}`,
    classes: ['transition-colors', 'transition-shadow'],
    value: lightTokens.get(name) ?? '',
    description: MOTION_NOTES[name],
  }))
}
