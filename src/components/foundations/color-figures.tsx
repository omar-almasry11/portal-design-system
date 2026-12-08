import { Check, CircleAlert, Info, Sparkles } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'

import { lightScope } from '@/components/foundations/token-source'

/*
 * Illustrations for Foundations › Colour › Applying colour.
 *
 * Every colour in a figure is the live token (`var(--role)`), never a copied value, so a figure
 * follows the token file and shows the dark theme under a `.dark` scope. Layout and labels use
 * the `ds-*` documentation styles in `.storybook/preview.css`.
 */

const role = (name: string) => `var(--${name})`

function Marker({ n }: { n: number }) {
  return <span className="ds-marker">{n}</span>
}

type LegendItem = { token: string; note: string }

function Figure({
  label,
  legend,
  children,
}: {
  label: string
  legend?: LegendItem[]
  children: ReactNode
}) {
  return (
    <figure className="sb-unstyled ds-figure" aria-label={label}>
      <div className="ds-figure-stage">{children}</div>
      {legend && (
        <figcaption>
          <ol className="ds-legend">
            {legend.map((item, index) => (
              <li key={item.token}>
                <Marker n={index + 1} />
                <span>
                  <code>{item.token}</code>
                  {item.note}
                </span>
              </li>
            ))}
          </ol>
        </figcaption>
      )}
    </figure>
  )
}

/* ------------------------------------------------------- App framing */

export type FramingLevel = 'canvas' | 'surface' | 'fill'

const LEVELS: FramingLevel[] = ['canvas', 'surface', 'fill']

/** The portal's layers pulled apart: the canvas, the surfaces on it, the fills on those. */
function LayerStack({ level }: { level: FramingLevel }) {
  const depth = LEVELS.indexOf(level)
  return (
    <div className="ds-iso" aria-hidden="true">
      <div className="ds-iso-scene">
        <div className="ds-iso-layer ds-iso-canvas">
          <span className="ds-iso-sidebar" />
        </div>
        {depth >= 1 && (
          <div className="ds-iso-layer ds-iso-surfaces">
            <span className="ds-iso-card" />
            <span className="ds-iso-card" />
            <span className="ds-iso-card ds-iso-card-wide" />
          </div>
        )}
        {depth >= 2 && (
          <div className="ds-iso-layer ds-iso-fills">
            <span className="ds-iso-fill" style={{ background: role('action') }} />
            <span className="ds-iso-fill" style={{ background: role('info-surface') }} />
            <span className="ds-iso-fill" style={{ background: role('chip-success') }} />
          </div>
        )}
      </div>
    </div>
  )
}

type MockMarks = Partial<
  Record<
    'canvas' | 'sidebar' | 'card' | 'subtle' | 'selected' | 'action' | 'tag' | 'status',
    number
  >
>

/** A small portal page drawn from the live tokens: sidebar, canvas, cards, a button, a tag. */
export function PortalMock({
  level = 'fill',
  marks = {},
}: {
  level?: FramingLevel
  marks?: MockMarks
}) {
  const depth = LEVELS.indexOf(level)
  const mark = (key: keyof MockMarks) => (marks[key] ? <Marker n={marks[key]} /> : null)
  return (
    <div className="ds-mock" aria-hidden="true">
      <div className="ds-mock-sidebar">
        {mark('sidebar')}
        <span className="ds-mock-logo" />
        <span className="ds-mock-nav" />
        <span className={depth >= 1 ? 'ds-mock-nav ds-mock-nav-selected' : 'ds-mock-nav'}>
          {depth >= 1 && mark('selected')}
        </span>
        <span className="ds-mock-nav" />
        <span className="ds-mock-nav" />
      </div>
      <div className="ds-mock-main">
        {mark('canvas')}
        <span className="ds-mock-title" />
        <span className="ds-mock-line ds-mock-line-short" />
        {depth >= 1 && (
          <div className="ds-mock-cards">
            <div className="ds-mock-card">
              {mark('card')}
              <span className="ds-mock-heading" />
              <span className="ds-mock-line" />
              <span className="ds-mock-line ds-mock-line-short" />
              {depth >= 2 && (
                <span className="ds-mock-row">
                  <span className="ds-mock-button">
                    {mark('action')}
                    <span />
                  </span>
                  <span className="ds-mock-tag">{mark('tag')}</span>
                </span>
              )}
            </div>
            <div className="ds-mock-card">
              <span className="ds-mock-heading" />
              <span className="ds-mock-inset">
                {mark('subtle')}
                <span className="ds-mock-line" />
                <span className="ds-mock-line ds-mock-line-short" />
              </span>
              {depth >= 2 && (
                <span className="ds-mock-status">
                  {mark('status')}
                  <span />
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const FRAMING: Record<FramingLevel, { label: string; marks: MockMarks; legend: LegendItem[] }> = {
  canvas: {
    label: 'The canvas: the page and the sidebar',
    marks: { canvas: 1, sidebar: 2 },
    legend: [
      { token: 'surface-canvas', note: 'The page behind everything.' },
      { token: 'sidebar', note: 'The navigation, raised beside the page.' },
    ],
  },
  surface: {
    label: 'Surfaces on the canvas: cards, insets and the selected item',
    marks: { card: 1, subtle: 2, selected: 3 },
    legend: [
      { token: 'surface-raised', note: 'A card: the main content.' },
      { token: 'surface-subtle', note: 'A quiet group inside a card.' },
      { token: 'surface-selected', note: 'The open or selected item.' },
    ],
  },
  fill: {
    label: 'Fills on a surface: an action, a tag and a status',
    marks: { action: 1, tag: 2, status: 3 },
    legend: [
      { token: 'action', note: 'The primary action.' },
      { token: 'info-surface', note: 'A tag that sorts content.' },
      { token: 'success-surface', note: 'A message that something worked.' },
    ],
  },
}

/** One step of the framing story: the layers so far, pulled apart and flat, with their roles. */
export function FramingFigure({ level }: { level: FramingLevel }) {
  const figure = FRAMING[level]
  return (
    <Figure label={figure.label} legend={figure.legend}>
      <LayerStack level={level} />
      <PortalMock level={level} marks={figure.marks} />
    </Figure>
  )
}

/** The same page in each theme. Nothing is restyled: the roles point at other values. */
export function ThemeFigure() {
  return (
    <Figure label="The same page in the light and the dark theme">
      <div className="ds-theme-pair">
        <div>
          <p className="ds-figure-label">Light</p>
          <PortalMock />
        </div>
        <div>
          <p className="ds-figure-label">Dark</p>
          <div className="dark">
            <PortalMock />
          </div>
        </div>
      </div>
    </Figure>
  )
}

/* ----------------------------------------------------- Text and icons */

const TEXT_ROLES: Array<LegendItem & { sample: string; className: string }> = [
  {
    token: 'brand-ink',
    note: 'Headings and brand marks.',
    sample: 'Preferred partners',
    className: 'ds-text-heading',
  },
  {
    token: 'foreground',
    note: 'Primary text and icons.',
    sample: 'Offers your clients can book this season.',
    className: 'ds-text-body',
  },
  {
    token: 'foreground-secondary',
    note: 'Supporting text.',
    sample: 'Updated weekly by the partner relations team.',
    className: 'ds-text-small',
  },
  {
    token: 'foreground-tertiary',
    note: 'The quietest text that is still read.',
    sample: 'Last updated 2 December',
    className: 'ds-text-small',
  },
  {
    token: 'link',
    note: 'A link inside text.',
    sample: 'Read the program terms',
    className: 'ds-text-link',
  },
  {
    token: 'action-ink',
    note: 'The action colour as text or an icon.',
    sample: 'View all offers',
    className: 'ds-text-action',
  },
  {
    token: 'foreground-disabled',
    note: 'A control that cannot be used. Never content.',
    sample: 'Export (unavailable)',
    className: 'ds-text-small',
  },
]

export function TextFigure() {
  return (
    <Figure label="Text roles on a card" legend={TEXT_ROLES}>
      <div className="ds-text-card">
        {TEXT_ROLES.map((item, index) => (
          <p key={item.token} className={item.className} style={{ color: role(item.token) }}>
            <Marker n={index + 1} />
            {item.sample}
          </p>
        ))}
      </div>
    </Figure>
  )
}

/* ------------------------------------------------- Interaction states */

type StateSet = {
  label: string
  /** Default, hover, pressed. */
  roles: [string, string, string]
  /** Ink drawn on each swatch. */
  ink: string
  line?: boolean
}

const STATE_SETS: StateSet[] = [
  {
    label: 'Primary action',
    roles: ['action', 'action-hover', 'action-active'],
    ink: 'action-foreground',
  },
  {
    label: 'Neutral surface',
    roles: ['surface-raised', 'surface-hover', 'surface-active'],
    ink: 'foreground',
  },
  {
    label: 'Destructive action',
    roles: ['destructive', 'destructive-hover', 'destructive-active'],
    ink: 'destructive-foreground',
  },
  {
    label: 'Boundary',
    roles: ['border', 'border-hover', 'border-active'],
    ink: 'foreground',
    line: true,
  },
]

const STATE_NAMES = ['Default', 'Hover', 'Pressed']

function StateSwatch({ set, index }: { set: StateSet; index: number }) {
  const name = set.roles[index] ?? ''
  const style: CSSProperties = set.line
    ? { background: role('surface-raised'), borderColor: role(name), color: role(set.ink) }
    : { background: role(name), borderColor: role('border'), color: role(set.ink) }
  return (
    <li className="ds-state">
      <span className="ds-state-swatch" style={style}>
        Aa
      </span>
      <span className="ds-state-name">
        {set.line && index === 2 ? 'Selected' : STATE_NAMES[index]}
      </span>
      <code>{name}</code>
    </li>
  )
}

/** Each state is a role of its own, one step from the last. */
export function StatesFigure({ theme = 'light' }: { theme?: 'light' | 'dark' }) {
  return (
    <Figure label={`Default, hover and pressed roles in the ${theme} theme`}>
      <div
        className={theme === 'dark' ? 'dark ds-states ds-states-dark' : 'ds-states ds-scope-light'}
        style={theme === 'dark' ? undefined : lightScope}
      >
        {STATE_SETS.map((set) => (
          <div key={set.label} className="ds-state-set">
            <p className="ds-figure-label">{set.label}</p>
            <ol className="ds-state-row">
              {set.roles.map((name, index) => (
                <StateSwatch key={name} set={set} index={index} />
              ))}
            </ol>
          </div>
        ))}
      </div>
    </Figure>
  )
}

/* --------------------------------------------------- Borders and focus */

const FIELD_STATES = [
  { label: 'Default', border: 'border', ring: false, token: 'border' },
  { label: 'Hover', border: 'border-hover', ring: false, token: 'border-hover' },
  { label: 'Focused', border: 'border-active', ring: true, token: 'focus-ring' },
  { label: 'Invalid', border: 'destructive-border', ring: false, token: 'destructive-border' },
]

export function BorderFigure() {
  return (
    <Figure label="A field's boundary in each state">
      <ul className="ds-fields">
        {FIELD_STATES.map((state) => (
          <li key={state.label}>
            <span className="ds-figure-label">{state.label}</span>
            <span
              className="ds-field"
              style={{
                borderColor: role(state.border),
                outline: state.ring ? `2px solid ${role('focus-ring')}` : undefined,
              }}
            >
              Agency name
            </span>
            <code>{state.token}</code>
          </li>
        ))}
      </ul>
    </Figure>
  )
}

/* ------------------------------------------------- Status and meaning */

const MESSAGES = [
  {
    icon: Check,
    title: 'Profile saved',
    surface: 'success-surface',
    ink: 'success-strong',
    border: 'success-border',
  },
  {
    icon: CircleAlert,
    title: 'Two fields need attention',
    surface: 'destructive-surface',
    ink: 'destructive-strong',
    border: 'destructive-border',
  },
  {
    icon: Info,
    title: 'Enrolment opens Monday',
    surface: 'info-surface',
    ink: 'info-foreground',
    border: 'info-surface',
  },
  {
    icon: Sparkles,
    title: 'Partner of the Month',
    surface: 'promo',
    ink: 'promo-foreground',
    border: 'promo-border',
  },
]

/** A status is a surface, its ink and an icon together. Colour never carries it alone. */
export function StatusFigure() {
  return (
    <Figure label="Status messages: a surface, its ink and an icon">
      <ul className="ds-messages">
        {MESSAGES.map(({ icon: Icon, ...message }) => (
          <li key={message.title}>
            <span
              className="ds-message"
              style={{
                background: role(message.surface),
                color: role(message.ink),
                borderColor: role(message.border),
              }}
            >
              <Icon aria-hidden="true" size={16} />
              {message.title}
            </span>
            <code>
              {message.surface} + {message.ink}
            </code>
          </li>
        ))}
      </ul>
    </Figure>
  )
}

const EMPHASIS = [
  {
    label: 'Brand',
    quiet: ['brand-subtle', 'brand'],
    loud: ['brand', 'brand-foreground'],
  },
  {
    label: 'Success',
    quiet: ['success-surface', 'success-strong'],
    loud: ['chip-success', 'chip-foreground'],
  },
  {
    label: 'Error',
    quiet: ['destructive-surface', 'destructive-strong'],
    loud: ['chip-urgent', 'chip-foreground'],
  },
  {
    label: 'Information',
    quiet: ['info-surface', 'info-foreground'],
    loud: ['inverse', 'inverse-foreground'],
  },
] as const

function Pill({ pair, children }: { pair: readonly [string, string]; children: ReactNode }) {
  return (
    <span className="ds-pill" style={{ background: role(pair[0]), color: role(pair[1]) }}>
      {children}
    </span>
  )
}

/** The same meaning at two volumes: a wash for what repeats, a fill for what must be seen. */
export function EmphasisFigure() {
  return (
    <Figure label="Quiet and loud versions of the same meaning">
      <table className="ds-emphasis">
        <thead>
          <tr>
            <td />
            <th scope="col">Quiet: a wash and its ink</th>
            <th scope="col">Loud: a fill and its ink</th>
          </tr>
        </thead>
        <tbody>
          {EMPHASIS.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>
                <Pill pair={row.quiet}>{row.label}</Pill>
                <code>{row.quiet.join(' + ')}</code>
              </td>
              <td>
                <Pill pair={row.loud}>{row.label}</Pill>
                <code>{row.loud.join(' + ')}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Figure>
  )
}

/* ------------------------------------------------------ Brand moments */

const BRAND_TILES = [
  { surface: 'brand', ink: 'brand-foreground', note: 'The footer and brand bands' },
  {
    surface: 'brand-surface',
    ink: 'brand-surface-foreground',
    note: 'A warm panel; the mat behind logos',
  },
  { surface: 'brand-subtle', ink: 'brand', note: 'A quiet brand wash' },
  { surface: 'surface-raised', ink: 'brand-ink', note: 'Brand as ink: headings, the logo' },
  { surface: 'inverse', ink: 'inverse-foreground', note: 'A contrast break' },
]

export function BrandFigure({ theme = 'light' }: { theme?: 'light' | 'dark' }) {
  return (
    <Figure label={`Brand surfaces and their ink in the ${theme} theme`}>
      <ul
        className={theme === 'dark' ? 'dark ds-tiles ds-states-dark' : 'ds-tiles ds-scope-light'}
        style={theme === 'dark' ? undefined : lightScope}
      >
        {BRAND_TILES.map((tile) => (
          <li key={tile.surface}>
            <span
              className="ds-tile"
              style={{ background: role(tile.surface), color: role(tile.ink) }}
            >
              <span className="ds-tile-title">Ensemble</span>
              <span>{tile.note}</span>
            </span>
            <code>
              {tile.surface} + {tile.ink}
            </code>
          </li>
        ))}
      </ul>
    </Figure>
  )
}

/* ---------------------------------------------------- Overlay and scrim */

export function OverlayFigure() {
  return (
    <Figure
      label="A scrim under text on a photo, and an overlay behind a dialog"
      legend={[
        {
          token: 'scrim',
          note: 'A brand tint under text laid over a photo (scrim-bottom, scrim-top).',
        },
        { token: 'scrim-foreground', note: 'The text on it.' },
        { token: 'overlay', note: 'Dims the page behind a dialog or sheet.' },
        { token: 'surface-raised', note: 'The dialog itself.' },
      ]}
    >
      <div className="ds-overlay-pair" aria-hidden="true">
        <div className="ds-photo">
          <div className="scrim-bottom ds-photo-scrim">
            <Marker n={1} />
            <span style={{ color: role('scrim-foreground') }}>
              <Marker n={2} />
              Rhine in bloom
            </span>
          </div>
        </div>
        <div className="ds-dimmed">
          <PortalMock />
          <div className="ds-dimmer" style={{ background: role('overlay') }}>
            <Marker n={3} />
            <div className="ds-dialog">
              <Marker n={4} />
              <span className="ds-mock-heading" />
              <span className="ds-mock-line" />
              <span className="ds-mock-row">
                <span className="ds-mock-button">
                  <span />
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </Figure>
  )
}
