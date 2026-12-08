import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useLayoutEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'

import { FoundationPage } from '@/components/foundations/foundation-page'
import { TYPE_ROLES } from '@/components/foundations/type-roles'
import themeSource from '../../../tokens/theme.css?raw'

type Metrics = {
  size: string
  lineHeight: string
  letterSpacing: string
  fontWeight: string
  fontFamily: string
}

function useMetrics() {
  const ref = useRef<HTMLDivElement>(null)
  const [metrics, setMetrics] = useState<Record<string, Metrics>>({})
  useLayoutEffect(() => {
    if (!ref.current) return
    const samples = [...ref.current.querySelectorAll<HTMLElement>('[data-type-sample]')]
    setMetrics(
      Object.fromEntries(
        samples.map((sample) => {
          const style = getComputedStyle(sample)
          return [
            sample.dataset.typeSample,
            {
              size: style.fontSize,
              lineHeight: style.lineHeight,
              letterSpacing: style.letterSpacing,
              fontWeight: style.fontWeight,
              fontFamily: style.fontFamily,
            },
          ]
        }),
      ),
    )
  }, [])
  return { ref, metrics }
}

function TypographyFoundation() {
  const { ref, metrics } = useMetrics()
  return (
    <div ref={ref}>
      <FoundationPage
        title="Typography"
        description="Four role families make type predictable: headings establish structure, labels support navigation and controls, buttons identify actions, and copy carries information. Each utility bundles size, line-height, tracking, weight and font family."
      >
        <section className="mb-10" aria-labelledby="font-families-heading">
          <h2 id="font-families-heading" className="foundation-text text-heading-24">
            Font families
          </h2>
          <p className="foundation-muted text-copy-14 mt-1 mb-4 max-w-3xl">
            Inter does the functional work. Larken adds Ensemble character to structural headings.
            Mono roles are reserved for short identifiers and aligned values.
          </p>
          <div className="grid gap-4 lg:grid-cols-3">
            <article className="foundation-border foundation-card rounded-lg border p-5">
              <p className="foundation-muted text-label-12-mono mb-4">INTER · FUNCTIONAL</p>
              <p className="text-copy-18 foundation-text">Clear, practical, dependable.</p>
              <p className="foundation-muted text-copy-14 mt-3">
                Copy, labels, buttons, controls and navigation.
              </p>
            </article>
            <article className="foundation-border foundation-card rounded-lg border p-5">
              <p className="foundation-muted text-label-12-mono mb-4">LARKEN · DISPLAY</p>
              <p className="text-heading-32 foundation-text">Distinctly Ensemble.</p>
              <p className="foundation-muted text-copy-14 mt-3">
                Structural headings, from compact titles to page introductions.
              </p>
            </article>
            <article className="foundation-border foundation-card rounded-lg border p-5">
              <p className="foundation-muted text-label-12-mono mb-4">MONOSPACE · DATA</p>
              <p className="text-label-12-mono foundation-text">AG-2048-19</p>
              <p className="foundation-muted text-copy-14 mt-3">
                Short identifiers and values where alignment helps scanning.
              </p>
            </article>
          </div>
          <div className="foundation-border foundation-inset mt-4 rounded-lg border p-5">
            <h3 className="foundation-text text-heading-20">
              Brand guide translated for product UI
            </h3>
            <p className="foundation-muted text-copy-14 mt-2 max-w-4xl">
              The core portal uses Inter and Larken Regular. Larken Light is reserved for tested,
              large-format editorial work; campaign display faces are not used for functional text.
            </p>
          </div>
        </section>

        <section className="mb-10" aria-labelledby="type-scale-heading">
          <h2 id="type-scale-heading" className="foundation-text text-heading-24">
            Role scale
          </h2>
          <p className="foundation-muted text-copy-14 mt-1 mb-4 max-w-3xl">
            Choose by purpose, not visual guesswork. Heading level remains semantic HTML structure;
            its visual role can be selected independently.
          </p>
          <div className="space-y-6">
            {(['Headings', 'Buttons', 'Labels', 'Copy'] as const).map((category) => (
              <section
                key={category}
                className="foundation-border foundation-card overflow-hidden rounded-lg border"
                aria-label={category}
              >
                <h3 className="foundation-text text-label-14 border-b px-5 py-3">{category}</h3>
                <div className="foundation-divide divide-y">
                  {TYPE_ROLES.filter((role) => role.category === category).map((role) => {
                    const value = metrics[role.name]
                    return (
                      <article
                        key={role.name}
                        className="grid gap-4 p-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-center"
                        data-type-role={role.name}
                        data-font-size={value?.size}
                        data-line-height={value?.lineHeight}
                        data-letter-spacing={value?.letterSpacing}
                        data-font-weight={value?.fontWeight}
                        data-font-family={value?.fontFamily}
                      >
                        <div className="min-w-0">
                          <code className="foundation-inset foundation-text text-label-12-mono rounded px-1.5 py-0.5">
                            text-{role.name}
                          </code>
                          <p className="foundation-muted text-label-12 mt-2">{role.usage}</p>
                          {value && (
                            <p className="foundation-detail text-label-12-mono mt-2">
                              {value.size} / {value.lineHeight} · weight {value.fontWeight}
                            </p>
                          )}
                        </div>
                        <p
                          className={`text-${role.name} foundation-text wrap-anywhere`}
                          data-type-sample={role.name}
                        >
                          {role.sample}
                        </p>
                      </article>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </section>

        <section className="mb-10 grid gap-4 lg:grid-cols-2" aria-label="Typography guidance">
          <article className="foundation-border foundation-card rounded-lg border p-5">
            <h2 className="foundation-text text-heading-24">Usage rules</h2>
            <ul className="foundation-muted text-copy-14 mt-4 list-disc space-y-3 pl-5">
              <li>
                Use heading roles for hierarchy, label roles for short UI text, button roles for
                actions, and copy roles for sentences.
              </li>
              <li>
                Use copy-16 for primary prose, copy-18 for introductory text and copy-14 for
                supporting prose.
              </li>
              <li>
                12px labels are limited to short, non-essential metadata. Essential instructions and
                control labels are at least 14px.
              </li>
              <li>Actions use button-16 by default; compact actions use button-14.</li>
              <li>Avoid stacking extra font-weight or tracking utilities onto a role.</li>
              <li>
                Preserve comfortable line lengths and allow text to reflow at 200% zoom. Do not rely
                on size or weight alone to communicate meaning.
              </li>
            </ul>
          </article>
          <article className="foundation-border foundation-card rounded-lg border p-5">
            <h2 className="foundation-text text-heading-24">In context</h2>
            <p className="foundation-accent text-label-12 mt-4">RESOURCES</p>
            <h3 className="foundation-text text-heading-40 mt-2 mb-0">
              Build stronger member experiences
            </h3>
            <p className="foundation-muted text-copy-18 mt-3 max-w-2xl">
              Practical guidance, tools and updates to help your agency make confident decisions.
            </p>
            <h4 className="foundation-text text-heading-20 mt-8 mb-0">Latest guidance</h4>
            <p className="foundation-muted text-copy-16 mt-2 max-w-2xl">
              Start with the default copy role, then adjust based on hierarchy and reading context.
            </p>
            <p className="foundation-detail text-label-12 mt-4">Updated September 23, 2026</p>
          </article>
        </section>
      </FoundationPage>
    </div>
  )
}

const meta = {
  title: 'Foundations/Typography/Type scale',
  component: TypographyFoundation,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof TypographyFoundation>
export default meta
type Story = StoryObj<typeof meta>

async function expectResolvedTypeScale(canvasElement: HTMLElement) {
  await waitFor(() => {
    const rows = [...canvasElement.querySelectorAll<HTMLElement>('[data-type-role]')]
    expect(rows.length).toBe(TYPE_ROLES.length)
    expect(
      rows
        .filter(
          (row) =>
            !row.dataset.fontSize ||
            !row.dataset.lineHeight ||
            !row.dataset.letterSpacing ||
            !row.dataset.fontWeight ||
            !row.dataset.fontFamily,
        )
        .map((row) => row.dataset.typeRole),
      'type roles without a resolved size, line-height, tracking, weight or family',
    ).toEqual([])
  })
}

export const Overview: Story = {
  play: async ({ canvasElement }) => expectResolvedTypeScale(canvasElement),
}
export const Dark: Story = {
  decorators: [
    (StoryFn) => (
      <div className="dark">
        <StoryFn />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => expectResolvedTypeScale(canvasElement),
}

function declaredRoles(property: 'size' | 'line-height' | 'letter-spacing' | 'font-weight') {
  const suffix = property === 'size' ? '' : `--${property}`
  const pattern = new RegExp(`^\\s*--text-([a-z0-9]+(?:-[a-z0-9]+)*)${suffix}\\s*:`, 'gm')
  return [...themeSource.matchAll(pattern)].map((match) => match[1]).sort()
}

export const TokenCoverage: Story = {
  play: async ({ canvasElement }) => {
    const documented = TYPE_ROLES.map((role) => role.name).sort()
    expect(declaredRoles('size'), 'roles in theme.css and Storybook differ').toEqual(documented)
    expect(declaredRoles('line-height'), 'every role declares line-height').toEqual(documented)
    expect(declaredRoles('letter-spacing'), 'every role declares tracking').toEqual(documented)
    expect(declaredRoles('font-weight'), 'every role declares weight').toEqual(documented)
    await expectResolvedTypeScale(canvasElement)
  },
}
