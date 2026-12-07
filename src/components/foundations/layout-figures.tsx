import type { ReactNode } from 'react'

import { lightTokens, themeTokens } from '@/components/foundations/token-source'

/*
 * Illustrations for Foundations › Typography › Applying typography and Foundations › Spacing &
 * layout › Applying spacing.
 *
 * The type figures are set with the real type utilities (`text-heading-32`, `text-copy-16`, …),
 * and the spacing figures read their sizes from `theme.css`, so a figure follows the token file.
 * Layout and labels use the `ds-*` documentation styles in `.storybook/preview.css`.
 */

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

/* --------------------------------------------------------- Typography */

/** The two families side by side, each set in the roles it is used for. */
export function TypeFamiliesFigure() {
  return (
    <Figure label="The two type families">
      <div className="ds-type-families">
        <div className="ds-type-family">
          <span className="ds-figure-label">Fraunces · structure</span>
          <p className="text-heading-32 text-foreground">Preferred partners</p>
          <p className="text-heading-20 text-foreground">Offers for this season</p>
        </div>
        <div className="ds-type-family">
          <span className="ds-figure-label">Inter · everything else</span>
          <p className="text-copy-16 text-foreground">
            Offers your clients can book this season, updated weekly.
          </p>
          <p className="text-label-14 text-foreground">Email address</p>
          <p className="text-button-14 text-action-ink">View all offers</p>
        </div>
      </div>
    </Figure>
  )
}

const HIERARCHY: Array<LegendItem & { className: string; sample: string }> = [
  {
    token: 'text-heading-40',
    note: 'The page heading. One on a page.',
    className: 'text-heading-40 text-foreground',
    sample: 'Partner directory',
  },
  {
    token: 'text-copy-18',
    note: 'The introduction under a page heading.',
    className: 'text-copy-18 text-foreground-secondary',
    sample: 'Every preferred partner, with its offers and contacts.',
  },
  {
    token: 'text-heading-24',
    note: 'A card, dialog or subsection heading.',
    className: 'text-heading-24 text-foreground',
    sample: 'Harbourline Cruises',
  },
  {
    token: 'text-copy-16',
    note: 'Default reading text.',
    className: 'text-copy-16 text-foreground',
    sample: 'River and ocean sailings across Europe, with group rates for members.',
  },
  {
    token: 'text-label-14',
    note: 'Labels, controls and navigation.',
    className: 'text-label-14 text-foreground',
    sample: 'Main contact',
  },
  {
    token: 'text-copy-14',
    note: 'Supporting text and dense content.',
    className: 'text-copy-14 text-foreground-secondary',
    sample: 'Jordan Avery, Partner Relations',
  },
  {
    token: 'text-button-14',
    note: 'A compact action.',
    className: 'text-button-14 text-action-ink',
    sample: 'View profile',
  },
  {
    token: 'text-copy-12',
    note: 'The smallest text: metadata, never a paragraph.',
    className: 'text-copy-12 text-foreground-tertiary',
    sample: 'Updated 2 December',
  },
]

/** A page and a card on it, each line set in the role it would use and numbered. */
export function TypeHierarchyFigure() {
  const [heading, intro, ...card] = HIERARCHY
  const line = (item: (typeof HIERARCHY)[number], index: number) => (
    <p key={item.token} className={`ds-type-line ${item.className}`}>
      <Marker n={index + 1} />
      <span>{item.sample}</span>
    </p>
  )
  return (
    <Figure label="Type roles on a page" legend={HIERARCHY}>
      <div className="ds-type-page">
        {heading && line(heading, 0)}
        {intro && line(intro, 1)}
        <div className="ds-type-card">{card.map((item, index) => line(item, index + 2))}</div>
      </div>
    </Figure>
  )
}

/* ------------------------------------------------------------ Spacing */

const SPACING: LegendItem[] = [
  { token: 'px-page-inline', note: 'The page gutter, left and right. It grows with the window.' },
  { token: 'py-page-block', note: 'The space above and below the page content.' },
  { token: 'mb-heading', note: 'Between a heading and the content it introduces.' },
  { token: 'gap-section', note: 'Between sections stacked in the page column.' },
  { token: 'gap-grid', note: 'Between cards in a grid.' },
  { token: 'p-card', note: 'Padding inside a standard card.' },
]

function Zone({ n, className }: { n: number; className: string }) {
  return (
    <span className={`ds-space-zone ${className}`}>
      <Marker n={n} />
    </span>
  )
}

function SpaceCard({ marked = false }: { marked?: boolean }) {
  return (
    <div className="ds-space-card">
      {marked && <Zone n={6} className="ds-space-zone-card" />}
      <div className="ds-space-fill">
        <span className="ds-mock-line" />
        <span className="ds-mock-line ds-mock-line-short" />
      </div>
    </div>
  )
}

/** A page drawn as its spacing: every hatched band is one spacing role, numbered. */
export function SpacingFigure() {
  return (
    <Figure label="Spacing roles on a page" legend={SPACING}>
      <div className="ds-space-page">
        <Zone n={1} className="ds-space-zone-inline" />
        <Zone n={2} className="ds-space-zone-block" />
        <div className="ds-space-column">
          <div className="ds-space-section">
            <div className="ds-space-fill ds-space-heading" />
            <Zone n={3} className="ds-space-zone-heading" />
            <div className="ds-space-fill">
              <span className="ds-mock-line" />
              <span className="ds-mock-line ds-mock-line-short" />
            </div>
          </div>
          <Zone n={4} className="ds-space-zone-section" />
          <div className="ds-space-grid">
            <SpaceCard marked />
            <Zone n={5} className="ds-space-zone-grid" />
            <SpaceCard />
          </div>
        </div>
      </div>
    </Figure>
  )
}

const rem = (value: string | undefined) => Number.parseFloat(value ?? '0')

const MEASURES = [
  { name: 'reading', use: 'Policies, guidance, long text' },
  { name: 'content', use: 'Forms, detail views, standard pages' },
  { name: 'wide', use: 'Directories, dashboards, pages with a rail' },
]

/** The three page widths, drawn to scale against the widest. */
export function MeasureFigure() {
  const value = (name: string) =>
    themeTokens.get(`container-${name}`) ?? lightTokens.get(`container-${name}`)
  const widest = rem(value('wide')) || 1
  return (
    <Figure label="Page widths to scale">
      <div className="ds-measures">
        {MEASURES.map((measure) => {
          const size = rem(value(measure.name))
          return (
            <div key={measure.name} className="ds-measure">
              <div className="ds-measure-bar" style={{ width: `${(size / widest) * 100}%` }}>
                <code>max-w-{measure.name}</code>
                <span>
                  {size}rem · {size * 16}px
                </span>
              </div>
              <p className="ds-measure-use">{measure.use}</p>
            </div>
          )
        })}
      </div>
    </Figure>
  )
}
