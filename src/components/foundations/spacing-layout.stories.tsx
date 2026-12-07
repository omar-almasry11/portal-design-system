import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { FoundationPage } from '@/components/foundations/foundation-page'

import themeSource from '../../../tokens/theme.css?raw'

type LayoutRole = {
  utility: string
  value: string
  description: string
}

const LAYOUT_ROLES: LayoutRole[] = [
  {
    utility: 'px-page-inline',
    value: '16–32px, fluid',
    description: 'The shared page gutter. It grows gently with the viewport without a breakpoint.',
  },
  {
    utility: 'pt-page-block-start',
    value: '24–32px, fluid',
    description: 'Top padding on route shells (PageShell). Same scale as page-block.',
  },
  {
    utility: 'pb-page-block',
    value: '24–32px, fluid',
    description: 'Bottom padding on route shells (PageShell).',
  },
  {
    utility: 'max-w-reading',
    value: '672px / 42rem',
    description: 'Long-form prose, policies and focused explanatory content.',
  },
  {
    utility: 'max-w-content',
    value: '1152px / 72rem',
    description: 'Dense detail views, forms and standard information pages.',
  },
  {
    utility: 'max-w-wide',
    value: '1440px / 90rem',
    description: 'Directories, dashboards and pages that need a secondary rail.',
  },
]

function LayoutFoundation() {
  return (
    <FoundationPage
      title="Spacing &amp; layout"
      description="A small responsive contract for page edges, vertical rhythm and readable line length. Start with the layout role that describes the content—not a viewport-specific number."
    >
      <section className="max-w-wide mb-10" aria-labelledby="layout-roles-heading">
        <h2 id="layout-roles-heading" className="text-heading-24">
          Layout roles
        </h2>
        <p className="foundation-muted text-copy-14 max-w-reading mt-1 mb-4">
          These are the repeating route-level decisions. Component interiors continue to use their
          named spacing roles, such as <code className="font-mono">p-card</code> and{' '}
          <code className="font-mono">gap-grid</code>.
        </p>
        <div className="gap-grid grid md:grid-cols-2 xl:grid-cols-3">
          {LAYOUT_ROLES.map((role) => (
            <article
              key={role.utility}
              className="foundation-border foundation-card p-card-snug rounded-lg border"
              data-layout-role={role.utility}
            >
              <code className="foundation-inset text-label-12 rounded px-1.5 py-0.5 font-mono">
                {role.utility}
              </code>
              <p className="text-heading-20 mt-4">{role.value}</p>
              <p className="foundation-muted text-copy-14 mt-2">{role.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-wide mb-10" aria-labelledby="measures-heading">
        <h2 id="measures-heading" className="text-heading-24">
          Choose a measure before a grid
        </h2>
        <p className="foundation-muted text-copy-14 max-w-reading mt-1 mb-4">
          Content width is a readability decision. A wider shell does not mean every paragraph or
          control should expand to fill it.
        </p>
        <div className="space-y-grid">
          <article className="foundation-border foundation-card max-w-reading p-card rounded-lg border">
            <p className="text-label-12 foundation-accent font-semibold tracking-wide uppercase">
              max-w-reading
            </p>
            <h3 className="text-heading-24 mt-2">A comfortable line length for explanation</h3>
            <p className="foundation-muted text-copy-16 mt-3">
              Use this measure for guidance, policies and focused messages. It keeps scanning easy
              on large screens while the page gutter protects the same content on small screens.
            </p>
          </article>

          <article className="foundation-border foundation-card max-w-content p-card rounded-lg border">
            <p className="text-label-12 foundation-accent font-semibold tracking-wide uppercase">
              max-w-content
            </p>
            <div className="gap-grid grid min-w-0 md:grid-cols-[minmax(0,1fr)_18rem]">
              <div>
                <h3 className="text-heading-24">Details stay readable with supporting context</h3>
                <p className="foundation-muted text-copy-14 mt-2">
                  The main region is allowed to shrink. At narrower widths, the supporting content
                  drops below rather than forcing horizontal scrolling.
                </p>
              </div>
              <div className="foundation-inset p-card-snug rounded-md">
                <p className="text-label-12 font-semibold">Supporting panel</p>
                <p className="foundation-muted text-copy-14 mt-1">A bounded secondary rail.</p>
              </div>
            </div>
          </article>

          <article className="foundation-border foundation-card max-w-wide p-card rounded-lg border">
            <p className="text-label-12 foundation-accent font-semibold tracking-wide uppercase">
              max-w-wide
            </p>
            <div className="gap-grid grid sm:grid-cols-2 lg:grid-cols-3">
              {['Directory filters', 'Member results', 'Activity rail'].map((label) => (
                <div key={label} className="foundation-inset p-card-snug rounded-md">
                  <p className="text-copy-14 font-semibold">{label}</p>
                  <p className="foundation-muted text-label-12 mt-1">
                    One column first; more columns only when the content has room.
                  </p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="max-w-content" aria-labelledby="responsive-rules-heading">
        <h2 id="responsive-rules-heading" className="text-heading-24">
          Responsive rules
        </h2>
        <ul className="foundation-muted text-copy-14 mt-4 list-disc space-y-3 pl-5">
          <li>Build the single-column flow first; add columns at content-led breakpoints.</li>
          <li>
            Use <code className="font-mono">PageShell</code> (or{' '}
            <code className="font-mono">px-page-inline</code> /{' '}
            <code className="font-mono">pt-page-block-start</code> /{' '}
            <code className="font-mono">pb-page-block</code>) on route shells instead of repeating
            breakpoint-specific padding.
          </li>
          <li>
            Use <code className="font-mono">min-w-0</code> on flex or grid children that contain
            text, tables or media so they can shrink instead of creating horizontal overflow.
          </li>
          <li>
            Keep controls and prose inside <code className="font-mono">max-w-reading</code> or{' '}
            <code className="font-mono">max-w-content</code> even when the surrounding page uses
            <code className="font-mono"> max-w-wide</code>.
          </li>
          <li>
            Do not use a fixed viewport width to solve a layout problem. Use a bounded column,
            wrapping, or a single-column fallback instead.
          </li>
          <li>
            See Foundations/Grids for the choice between local grids, repeated cards and guide-lined
            sections.
          </li>
        </ul>
      </section>
    </FoundationPage>
  )
}

const meta = {
  title: 'Foundations/Spacing & layout/Layout roles',
  component: LayoutFoundation,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof LayoutFoundation>

export default meta
type Story = StoryObj<typeof meta>

export const Overview: Story = {
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelectorAll('[data-layout-role]')).toHaveLength(LAYOUT_ROLES.length)
  },
}

export const TokenCoverage: Story = {
  play: async ({ canvasElement }) => {
    expect(
      [...themeSource.matchAll(/^\s*--spacing-(page-inline|page-block|page-block-start):/gm)].map(
        (match) => match[1],
      ),
      'page spacing roles declared in theme.css',
    ).toEqual(['page-inline', 'page-block', 'page-block-start'])
    expect(
      [...themeSource.matchAll(/^\s*--container-(reading|content|wide):/gm)].map(
        (match) => match[1],
      ),
      'content width roles declared in theme.css',
    ).toEqual(['reading', 'content', 'wide'])
    expect(canvasElement.querySelector('[data-layout-role="max-w-wide"]')).not.toBeNull()
  },
}
