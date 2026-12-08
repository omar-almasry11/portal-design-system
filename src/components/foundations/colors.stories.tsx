import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useLayoutEffect, useRef, useState } from 'react'
import { expect, waitFor } from 'storybook/test'

import {
  DOCUMENTED,
  INK_SURFACE,
  LABEL_BY_KIND,
  PRIMITIVES,
  PRIMITIVE_GROUPS,
  STATE_FAMILIES,
  TOKEN_GROUPS,
  UTILITIES_BY_KIND,
  type ColorToken,
} from '@/components/foundations/color-roles'
import { FoundationPage } from '@/components/foundations/foundation-page'

// The token file's own source, so the coverage check below compares against what is
// actually declared rather than against the compiled stylesheet — Tailwind only emits the
// theme variables a build happens to use, and mixes its own built-ins in with ours.
import themeSource from '../../../tokens/theme.css?raw'

/*
 * Foundations/Colour/Contrast audit — a browsable view of the colour layer in `tokens/theme.css`.
 *
 * Every value on screen is read back from the live CSS custom property at render time, so this
 * story cannot drift from the token file: it has no copy of the palette of its own. Grouping and
 * intent below mirror the section comments in `theme.css`; the `Token coverage` story fails if a
 * `--color-*` token is added to the theme without being documented here.
 */

/**
 * Resolves custom properties against a node inside the rendered tree rather than against
 * `documentElement`, so a `.dark` wrapper reports the dark values.
 */
function useResolvedVars(vars: string[]) {
  const ref = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>({})

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    // Custom properties come back as authored (`color-mix()`, `var()`), which the contrast
    // check cannot parse. Painting each one and reading the used color yields a concrete color.
    const probe = document.createElement('span')
    probe.setAttribute('aria-hidden', 'true')
    probe.style.position = 'absolute'
    node.appendChild(probe)
    const styles = getComputedStyle(node)
    const entries = vars.map((name) => {
      const specified = styles.getPropertyValue(name).trim()
      // Keep authored hex/rgb so the page still shows the token, not a recomputed triplet.
      if (/^(#[\da-f]{3,8}|rgba?\()/i.test(specified)) return [name, specified]
      probe.style.color = `var(${name})`
      return [name, getComputedStyle(probe).color]
    })
    probe.remove()
    setValues(Object.fromEntries(entries))
  }, [vars])

  return { ref, values }
}

/*
 * Swatches resolve `--<role>`, not `--color-<role>`. The theme block is `@theme inline`, which
 * means Tailwind inlines these values into the utilities and never emits the `--color-*`
 * properties, so reading those back returns nothing. `theme.css` defines every alias as
 * `--color-X: var(--X)`; `Token coverage` fails if that stops being true.
 */
const COLOR_VARS = [...DOCUMENTED].map((name) => `--${name}`)
const PRIMITIVE_VARS = PRIMITIVES.map((name) => `--palette-${name}`)
const ALL_VARS = [...COLOR_VARS, ...PRIMITIVE_VARS]

const MINIMUM_TEXT_CONTRAST = 4.5

const ACTION_STATES = [
  { name: 'action', label: 'Default' },
  { name: 'action-hover', label: 'Hover' },
  { name: 'action-active', label: 'Active' },
] as const

function rgbChannels(value: string): [number, number, number] | null {
  const hex = value.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1]
  if (hex) {
    const expanded = hex.length === 3 ? [...hex].map((part) => part + part).join('') : hex
    return [0, 2, 4].map((offset) => Number.parseInt(expanded.slice(offset, offset + 2), 16)) as [
      number,
      number,
      number,
    ]
  }

  const rgb = value.match(
    /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*[\d.%]+)?\s*\)$/i,
  )
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]

  // Current Chromium reports a used color as `color(srgb r g b)` in 0–1 components.
  const srgb = value.match(/^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i)
  if (!srgb) return null
  return [1, 2, 3].map((index) => Math.round(Number(srgb[index]) * 255)) as [number, number, number]
}

/** The alpha of a used colour (`rgb(r g b / a)`, `rgba(…, a)`, `color(srgb r g b / a)`), 1 if opaque. */
function alphaOf(value: string): number {
  const match = value.match(/[,/]\s*([\d.]+)(%?)\s*\)$/)
  if (!match || /^rgb\(\s*[\d.]+[,\s]+[\d.]+[,\s]+[\d.]+\s*\)$/i.test(value)) return 1
  const alpha = Number(match[1])
  return match[2] ? alpha / 100 : alpha
}

/**
 * A translucent role (`overlay`, `scrim`) is never seen on its own: it sits over the page. Its
 * contrast is measured over the canvas it lands on, the realistic worst case for a light page or
 * a bright photo, so a translucent pair cannot pass on a value no reader ever sees.
 */
function composite(top: string, base: string): string {
  const alpha = alphaOf(top)
  const over = rgbChannels(top)
  const under = rgbChannels(base)
  if (alpha >= 1 || !over || !under) return top
  const [r, g, b] = over.map(
    (channel, index) => channel * alpha + (under[index] ?? 0) * (1 - alpha),
  )
  return `rgb(${Math.round(r ?? 0)} ${Math.round(g ?? 0)} ${Math.round(b ?? 0)})`
}

function relativeLuminance(value: string): number | null {
  const channels = rgbChannels(value)
  if (!channels) return null

  const [red, green, blue] = channels.map((channel) => {
    const normalized = channel / 255
    return normalized <= 0.04045 ? normalized / 12.92 : Math.pow((normalized + 0.055) / 1.055, 2.4)
  }) as [number, number, number]
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrastRatio(first: string, second: string): number | null {
  const firstLuminance = relativeLuminance(first)
  const secondLuminance = relativeLuminance(second)
  if (firstLuminance === null || secondLuminance === null) return null

  const lighter = Math.max(firstLuminance, secondLuminance)
  const darker = Math.min(firstLuminance, secondLuminance)
  return (lighter + 0.05) / (darker + 0.05)
}

function ContrastResult({
  ratio,
  foreground,
  background,
}: {
  ratio: number | null
  foreground: string
  background: string
}) {
  const passes = ratio !== null && ratio >= MINIMUM_TEXT_CONTRAST

  return (
    <div
      className="text-label-12 flex flex-wrap items-start justify-between gap-2 pt-1"
      data-text-contrast={ratio ?? 'unresolved'}
      data-contrast-pair={`${foreground} on ${background}`}
    >
      <span className="foundation-detail font-mono">
        text-{foreground} + bg-{background}
      </span>
      <span
        className={`shrink-0 font-semibold ${passes ? 'foundation-positive' : 'foundation-negative'}`}
      >
        {ratio === null ? 'Resolving…' : `${ratio.toFixed(2)}:1 ${passes ? 'AA' : 'Fail'}`}
      </span>
    </div>
  )
}

function Swatch({ token, values }: { token: ColorToken; values: Record<string, string> }) {
  const value = values[`--${token.name}`] ?? ''
  const utilities = UTILITIES_BY_KIND[token.kind].map((prefix) => `${prefix}${token.name}`)
  const label = LABEL_BY_KIND[token.kind]
  const inkSurfaceName = INK_SURFACE.get(token.name) ?? 'background'
  const inkSurface = values[`--${inkSurfaceName}`] ?? ''
  const pairedInk = token.pairedWith ? (values[`--${token.pairedWith}`] ?? '') : ''
  const canvas = values['--background'] ?? ''
  const ratio =
    token.kind === 'surface'
      ? contrastRatio(composite(value, canvas), pairedInk)
      : token.kind === 'ink'
        ? contrastRatio(value, composite(inkSurface, canvas))
        : null

  const preview =
    token.kind === 'surface' ? (
      <div
        className="flex h-24 items-center justify-center rounded-md px-4"
        style={{
          background: value,
          color: pairedInk,
        }}
        aria-label={`${token.name} background preview`}
      >
        <span className="text-heading-24 font-semibold">Aa</span>
        <span className="text-copy-14 ml-2 font-medium">Accessible text</span>
      </div>
    ) : token.kind === 'ink' || token.kind === 'disabled' ? (
      <div
        className="flex h-24 items-center justify-center rounded-md px-4"
        style={{ background: inkSurface, color: value }}
        aria-label={`${token.name} text preview`}
      >
        <span className="text-heading-24 font-semibold">Aa</span>
        <span className="text-copy-14 ml-2 font-medium">Text</span>
      </div>
    ) : token.kind === 'line' ? (
      <div
        className="foundation-inset flex h-24 items-center justify-center rounded-md p-5"
        aria-label={`${token.name} border and focus preview`}
      >
        <div
          className="bg-card text-foreground text-copy-14 flex size-full items-center justify-center rounded-md border-2 font-medium"
          style={{ borderColor: value, boxShadow: `0 0 0 3px ${value}` }}
        >
          Border / focus
        </div>
      </div>
    ) : (
      <div className="foundation-inset flex h-24 items-center rounded-md p-5">
        <div
          className="h-10 w-full rounded-md"
          style={{ background: value }}
          aria-label={`${token.name} non-text fill preview`}
        />
      </div>
    )

  return (
    <div className="foundation-border foundation-card rounded-lg border p-3">
      {preview}

      <div className="space-y-1 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="foundation-muted text-label-12 font-semibold tracking-wide uppercase">
            {label}
          </span>
          <span
            className="foundation-border size-4 shrink-0 rounded-full border"
            style={{ background: value }}
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-wrap gap-1 pt-1">
          {utilities.map((utility) => (
            <code
              key={utility}
              className="foundation-inset foundation-text text-label-12 rounded px-1.5 py-0.5 font-mono"
            >
              {utility}
            </code>
          ))}
        </div>
        <p className="foundation-muted text-label-12">{token.usage}</p>
        {token.kind === 'surface' && token.pairedWith ? (
          <ContrastResult ratio={ratio} foreground={token.pairedWith} background={token.name} />
        ) : null}
        {token.kind === 'ink' ? (
          <ContrastResult ratio={ratio} foreground={token.name} background={inkSurfaceName} />
        ) : null}
        <dl className="text-label-12 foundation-detail space-y-0.5 font-mono">
          <dt className="sr-only">CSS variable</dt>
          <dd>--{token.name}</dd>
          <dt className="sr-only">Resolved value</dt>
          <dd>{value || '—'}</dd>
        </dl>
      </div>
    </div>
  )
}

function ActionState({
  name,
  label,
  values,
  ink = 'action-foreground',
}: {
  name: string
  label: string
  values: Record<string, string>
  ink?: string
}) {
  const background = values[`--${name}`] ?? ''
  const foreground = values[`--${ink}`] ?? ''
  const ratio = contrastRatio(background, foreground)

  return (
    <div data-action-state={ink === 'action-foreground' ? name : undefined}>
      <div
        className="text-copy-14 flex min-h-12 items-center justify-center rounded-md px-4 font-semibold"
        style={{ background, color: foreground }}
      >
        {label}
      </div>
      <ContrastResult ratio={ratio} foreground={ink} background={name} />
    </div>
  )
}

function Palette() {
  const { ref, values } = useResolvedVars(ALL_VARS)

  return (
    <div ref={ref}>
      <FoundationPage
        title="Colour tokens"
        description={
          <>
            Every role in <code className="font-mono">tokens/theme.css</code>, with the
            utility class to use it. Values are read from the live CSS variable, so this page always
            reflects the token file. Components should use these roles—never a raw hex or a{' '}
            <code className="font-mono">--palette-*</code> value.
          </>
        }
      >
        <section className="foundation-border foundation-card p-card mb-10 rounded-lg border">
          <h2 className="text-heading-20 foundation-text">Component state relationships</h2>
          <p className="foundation-muted text-copy-14 mt-1 max-w-3xl">
            Each state is a named role with its own tested text pairing. Components should move
            through these relationships rather than darkening a colour with opacity.
          </p>
          <div className="gap-grid mt-5 grid md:grid-cols-2">
            <div>
              <p className="foundation-text text-label-12 mb-2 font-semibold tracking-wide uppercase">
                Interaction surfaces
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { name: 'surface-raised', ink: 'foreground', label: 'Default' },
                  { name: 'surface-hover', ink: 'foreground', label: 'Hover' },
                  { name: 'surface-active', ink: 'foreground', label: 'Pressed' },
                  {
                    name: 'surface-selected',
                    ink: 'foreground-selected',
                    label: 'Open / selected',
                  },
                ].map(({ name, ink, label }) => (
                  <div
                    key={name}
                    className="border-border text-label-12 flex min-h-12 items-center justify-center rounded-md border font-semibold"
                    style={{ background: values[`--${name}`], color: values[`--${ink}`] }}
                  >
                    {label}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="foundation-text text-label-12 mb-2 font-semibold tracking-wide uppercase">
                Primary action
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {ACTION_STATES.map((state) => (
                  <ActionState key={state.name} {...state} values={values} />
                ))}
              </div>
            </div>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {[
              ['border', 'Default boundary'],
              ['border-hover', 'Hover boundary'],
              ['focus-ring', 'Focus indicator'],
            ].map(([name, label]) => (
              <div
                key={name}
                className="bg-surface-raised text-foreground text-label-12 flex min-h-12 items-center justify-center rounded-md border-2 font-medium"
                style={{ borderColor: values[`--${name}`] }}
              >
                {label}
              </div>
            ))}
          </div>
        </section>

        <section className="foundation-card mb-10 rounded-lg border p-5">
          <h2 className="foundation-text text-heading-20">Status &amp; promotion states</h2>
          <p className="foundation-muted text-copy-14 max-w-reading mt-1 mb-6">
            Use a stable foreground across default, hover and pressed fills. Status messages use the
            quiet surface with strong ink. Keep an icon or explanatory label alongside status
            colour, and use the shared focus ring for keyboard navigation.
          </p>
          <div className="space-y-6">
            {STATE_FAMILIES.map(({ name, label }) => (
              <div key={name}>
                <h3 className="foundation-text text-heading-20 mb-2">{label}</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  {['Default', 'Hover', 'Active'].map((state, index) => (
                    <ActionState
                      key={state}
                      name={`${name}${index ? `-${state.toLowerCase()}` : ''}`}
                      label={state}
                      ink={`${name}-foreground`}
                      values={values}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="foundation-border foundation-card mb-10 max-w-5xl rounded-lg border p-5">
          <h2 className="text-heading-20 foundation-text">Accessible colour usage</h2>
          <div className="foundation-muted text-copy-14 mt-2 grid gap-3 md:grid-cols-3">
            <p>
              <strong className="foundation-text">Use documented pairs.</strong> Every background
              swatch names its approved text token. Do not substitute another text colour because it
              looks similar.
            </p>
            <p>
              <strong className="foundation-text">Body text must reach 4.5:1.</strong> We hold every
              documented pair to that threshold in both themes, even when larger text could qualify
              at 3:1.
            </p>
            <p>
              <strong className="foundation-text">Non-text fills are not backgrounds.</strong> Chart
              and control fills need labels, shapes, or other cues; never place text directly on
              them unless a separately tested pair is defined.
            </p>
          </div>
        </section>

        {TOKEN_GROUPS.map((group) => (
          <section key={group.title} className="mb-10">
            <h2 className="text-heading-20 foundation-text">{group.title}</h2>
            <p className="foundation-muted text-copy-14 mt-1 mb-4 max-w-3xl">{group.description}</p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4">
              {group.tokens.map((token) => (
                <Swatch key={token.name} token={token} values={values} />
              ))}
            </div>
          </section>
        ))}

        <section className="mb-4">
          <h2 className="text-heading-20 foundation-text">Primitive palette</h2>
          <p className="foundation-muted text-copy-14 mt-1 mb-4 max-w-3xl">
            Primitive values are intentionally <strong>not</strong> exposed to Tailwind — there is
            no <code className="font-mono">bg-palette-bordeaux</code>. Components use the semantic
            roles above, while this section keeps the relationship between the brand guide and the
            application implementation visible.
          </p>
          <div className="space-y-8">
            {PRIMITIVE_GROUPS.map((group) => (
              <div key={group.title}>
                <h3 className="text-heading-20 foundation-text">{group.title}</h3>
                <p className="foundation-muted text-copy-14 mt-1 mb-3 max-w-3xl">
                  {group.description}
                </p>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                  {group.names.map((name) => (
                    <div
                      key={name}
                      className="foundation-border foundation-card overflow-hidden rounded-lg border"
                    >
                      <div className="h-12" style={{ background: values[`--palette-${name}`] }} />
                      <div className="p-2">
                        <p className="text-label-12 font-mono">--palette-{name}</p>
                        <p className="foundation-detail text-label-12 font-mono">
                          {values[`--palette-${name}`] ?? '—'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </FoundationPage>
    </div>
  )
}

const meta = {
  title: 'Foundations/Colour/Contrast audit',
  component: Palette,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Palette>

export default meta
type Story = StoryObj<typeof meta>

async function expectAccessibleTextPairs(canvasElement: HTMLElement) {
  await waitFor(() => {
    const results = [...canvasElement.querySelectorAll<HTMLElement>('[data-text-contrast]')]
    expect(results.length, 'no text/background contrast pairs were checked').toBeGreaterThan(0)
    expect(
      results
        .filter((result) => {
          const ratio = Number(result.dataset.textContrast)
          return !Number.isFinite(ratio) || ratio < MINIMUM_TEXT_CONTRAST
        })
        .map((result) => `${result.dataset.contrastPair}: ${result.dataset.textContrast}:1`),
      `text pairs below ${MINIMUM_TEXT_CONTRAST}:1`,
    ).toEqual([])

    expect(
      canvasElement.querySelectorAll('[data-action-state]').length,
      'the primary action must show default, hover and active states',
    ).toBe(ACTION_STATES.length)
  })
}

export const Light: Story = {
  play: async ({ canvasElement }) => expectAccessibleTextPairs(canvasElement),
}

export const Dark: Story = {
  decorators: [
    (StoryFn) => (
      <div className="dark">
        <StoryFn />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => expectAccessibleTextPairs(canvasElement),
}

/** Declaration sites only: `--x: value`, never a `var(--x)` reference. */
function declaredTokens(prefix: string): string[] {
  const pattern = new RegExp(`^\\s*--${prefix}-([a-z0-9-]+)\\s*:`, 'gm')
  return [...themeSource.matchAll(pattern)].flatMap((match) => match[1] ?? []).sort()
}

/**
 * Guards the reason this story exists. If a role is added to `theme.css` and not documented here,
 * this page silently stops being the full picture and people go back to reading the CSS; if a role
 * is renamed or dropped, this page starts advertising a class that no longer works. Both fail here.
 */
export const TokenCoverage: Story = {
  play: async ({ canvasElement }) => {
    const declaredRoles = declaredTokens('color')

    // Guards the guard: a bad parse would make every check below pass vacuously.
    expect(declaredRoles.length).toBeGreaterThan(0)

    expect(
      declaredRoles.filter((name) => !DOCUMENTED.has(name)),
      'roles in theme.css missing from Foundations/Colour/Contrast audit',
    ).toEqual([])

    expect(
      [...DOCUMENTED].filter((name) => !declaredRoles.includes(name)).sort(),
      'roles documented here that no longer exist in theme.css',
    ).toEqual([])

    expect(
      TOKEN_GROUPS.flatMap((group) => group.tokens)
        .filter((token) => token.kind === 'surface' && !token.pairedWith)
        .map((token) => token.name),
      'background roles missing an approved text pairing',
    ).toEqual([])

    expect(declaredTokens('palette'), 'primitive palette out of sync with theme.css').toEqual(
      [...PRIMITIVES].sort(),
    )

    // The swatches resolve `--<role>` directly, which only works while every Tailwind alias is a
    // plain 1:1 passthrough. If one starts pointing somewhere else, the preview would quietly show
    // the wrong colour, so fail here instead.
    const aliases = [
      ...themeSource.matchAll(/^\s*--color-([a-z0-9-]+)\s*:\s*var\(--([a-z0-9-]+)\)\s*;/gm),
    ]
    expect(aliases.length, 'a --color-* alias is no longer a simple var() passthrough').toBe(
      declaredRoles.length,
    )
    expect(
      aliases
        .filter(([, role, target]) => role !== target)
        .map(([, role, target]) => `${role} -> ${target}`),
      'a --color-* alias no longer points at its matching role variable',
    ).toEqual([])

    await expectAccessibleTextPairs(canvasElement)
  },
}
