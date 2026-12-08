/*
 * The colour roles of `tokens/theme.css`, with what each is for.
 *
 * One list for every page that shows colour: Foundations › Colour › Contrast audit (which checks
 * every pair and fails when a role is missing here), the Tokens › Colour reference tables and the
 * token tables on Applying colour. Grouping and intent mirror the section comments in `theme.css`.
 */

/** How a role is meant to be applied, which is what decides the utilities we advertise. */
export type TokenKind = 'surface' | 'ink' | 'line' | 'fill' | 'disabled'

export type ColorToken = {
  /** Role name: `--color-<name>` in the theme, `<utility>-<name>` in markup. */
  name: string
  kind: TokenKind
  /** What the role is for. Sourced from the section comments in `theme.css`. */
  usage: string
  /** Ink role to preview on top of this surface, where the theme defines a pair. */
  pairedWith?: string
}

export type TokenGroup = {
  title: string
  description: string
  tokens: ColorToken[]
}

/**
 * Utilities are derived from `kind` rather than listed by hand. Tailwind will happily generate
 * `bg-foreground-secondary` and `text-background`, but advertising those would document the
 * colour system as looser than it is, so each role only shows the utilities it is meant for.
 */
export const UTILITIES_BY_KIND: Record<TokenKind, string[]> = {
  surface: ['bg-'],
  ink: ['text-'],
  line: ['border-', 'ring-', 'outline-'],
  fill: ['bg-'],
  disabled: ['text-'],
}

export const LABEL_BY_KIND: Record<TokenKind, string> = {
  surface: 'Background',
  ink: 'Text',
  line: 'Border / focus',
  fill: 'Non-text fill',
  disabled: 'Inactive text',
}

export const STATUS_FAMILIES = [
  { name: 'success', label: 'Success', usage: 'Confirmation and successful outcomes.' },
  { name: 'destructive', label: 'Destructive', usage: 'Errors and destructive actions.' },
] as const

export const PROMO_FAMILY = {
  name: 'promo',
  label: 'Promotion',
  usage: 'Promotional and featured content.',
}

export const STATE_FAMILIES = [...STATUS_FAMILIES, PROMO_FAMILY]

export const TOKEN_GROUPS: TokenGroup[] = [
  {
    title: 'Relational UI',
    description:
      'The default component vocabulary. Choose a role by its relationship to the surrounding surface and interaction state, not by its hue.',
    tokens: [
      {
        name: 'surface-canvas',
        kind: 'surface',
        usage: 'Default page canvas.',
        pairedWith: 'foreground',
      },
      {
        name: 'surface-subtle',
        kind: 'surface',
        usage: 'Quiet differentiation behind grouped content.',
        pairedWith: 'foreground',
      },
      {
        name: 'surface-raised',
        kind: 'surface',
        usage: 'Cards, menus and controls raised above the canvas.',
        pairedWith: 'foreground',
      },
      {
        name: 'surface-hover',
        kind: 'surface',
        usage: 'Neutral hover surface for a non-primary interactive element.',
        pairedWith: 'foreground',
      },
      {
        name: 'surface-active',
        kind: 'surface',
        usage: 'Pressed neutral surface.',
        pairedWith: 'foreground',
      },
      {
        name: 'surface-selected',
        kind: 'surface',
        usage: 'Orange wash for open and selected navigation, tables and controls.',
        pairedWith: 'foreground-selected',
      },
      { name: 'foreground', kind: 'ink', usage: 'Primary text and icons.' },
      {
        name: 'foreground-selected',
        kind: 'ink',
        usage: 'Paired ink on open and selected surfaces.',
      },
      { name: 'foreground-secondary', kind: 'ink', usage: 'Supporting text and icons.' },
      { name: 'foreground-tertiary', kind: 'ink', usage: 'Lowest-emphasis available text.' },
      {
        name: 'foreground-disabled',
        kind: 'disabled',
        usage: 'Inactive controls only; do not use for readable content.',
      },
      {
        name: 'surface-disabled',
        kind: 'fill',
        usage: 'Inactive control fill; pair with disabled ink only for unavailable controls.',
      },
      { name: 'border', kind: 'line', usage: 'Default component boundary.' },
      { name: 'border-hover', kind: 'line', usage: 'Hovered component boundary.' },
      { name: 'border-active', kind: 'line', usage: 'Selected or active component boundary.' },
      { name: 'focus-ring', kind: 'line', usage: 'Keyboard focus indicator.' },
      {
        name: 'grid-guide',
        kind: 'line',
        usage: 'Layout guide lines. Stays visible on both raised and subtle surfaces.',
      },
      {
        name: 'action',
        kind: 'surface',
        usage: 'Primary action fill.',
        pairedWith: 'action-foreground',
      },
      {
        name: 'action-hover',
        kind: 'surface',
        usage: 'Hovered primary action fill.',
        pairedWith: 'action-foreground',
      },
      {
        name: 'action-active',
        kind: 'surface',
        usage: 'Pressed primary action fill.',
        pairedWith: 'action-foreground',
      },
      { name: 'action-foreground', kind: 'ink', usage: 'Text and icon ink on every action state.' },
      {
        name: 'action-ink',
        kind: 'ink',
        usage:
          'The action colour as text or an icon on a neutral surface (outline buttons, links, eyebrows). Lighter than the fill in dark.',
      },
      { name: 'action-ink-hover', kind: 'ink', usage: 'Action text on a hovered neutral surface.' },
      {
        name: 'action-ink-active',
        kind: 'ink',
        usage: 'Action text on a pressed neutral surface.',
      },
    ],
  },
  {
    title: 'Brand identity',
    description:
      'Ensemble brand roles. Reach for these when something should read as Ensemble rather than as ordinary UI.',
    tokens: [
      {
        name: 'brand',
        kind: 'surface',
        usage: 'Primary brand surface.',
        pairedWith: 'brand-foreground',
      },
      { name: 'brand-foreground', kind: 'ink', usage: 'Ink on a `brand` surface.' },
      {
        name: 'brand-ink',
        kind: 'ink',
        usage:
          'Brand colour as text: headings, the logo, brand icons and indicators on a neutral surface. Bordeaux in light, Sand in dark.',
      },
      {
        name: 'brand-subtle',
        kind: 'surface',
        usage: 'Low-emphasis brand wash.',
        pairedWith: 'brand',
      },
      {
        name: 'brand-surface',
        kind: 'surface',
        usage: 'Brand-tinted panel behind longer content.',
        pairedWith: 'brand-surface-foreground',
      },
      { name: 'brand-surface-foreground', kind: 'ink', usage: 'Ink on a `brand-surface` panel.' },
    ],
  },
  {
    title: 'Supporting surfaces',
    description: 'Informational and inverted surfaces that sit alongside the brand roles.',
    tokens: [
      {
        name: 'info',
        kind: 'surface',
        usage: 'Ocean fill for informational emphasis, including the main tag.',
        pairedWith: 'brand-foreground',
      },
      {
        name: 'info-hover',
        kind: 'surface',
        usage: 'Hovered Ocean fill.',
        pairedWith: 'brand-foreground',
      },
      {
        name: 'info-active',
        kind: 'surface',
        usage: 'Pressed Ocean fill.',
        pairedWith: 'brand-foreground',
      },
      {
        name: 'info-surface',
        kind: 'surface',
        usage: 'Light blue Sky panel, including the secondary tag.',
        pairedWith: 'info-foreground',
      },
      {
        name: 'info-surface-hover',
        kind: 'surface',
        usage: 'Hovered Sky panel.',
        pairedWith: 'info-foreground',
      },
      { name: 'info-foreground', kind: 'ink', usage: 'Dark ink on a Sky panel.' },
      {
        name: 'chip-success',
        kind: 'surface',
        usage: 'Success tag fill. Stays dark so white text remains readable.',
        pairedWith: 'chip-foreground',
      },
      {
        name: 'chip-success-hover',
        kind: 'surface',
        usage: 'Hovered success tag fill.',
        pairedWith: 'chip-foreground',
      },
      {
        name: 'chip-success-active',
        kind: 'surface',
        usage: 'Pressed success tag fill.',
        pairedWith: 'chip-foreground',
      },
      {
        name: 'chip-urgent',
        kind: 'surface',
        usage: 'Urgent tag fill. Stays dark so white text remains readable.',
        pairedWith: 'chip-foreground',
      },
      {
        name: 'chip-urgent-hover',
        kind: 'surface',
        usage: 'Hovered urgent tag fill.',
        pairedWith: 'chip-foreground',
      },
      {
        name: 'chip-urgent-active',
        kind: 'surface',
        usage: 'Pressed urgent tag fill.',
        pairedWith: 'chip-foreground',
      },
      { name: 'chip-foreground', kind: 'ink', usage: 'White ink on a dark tag fill.' },
      {
        name: 'inverse',
        kind: 'surface',
        usage: 'Inverted surface for contrast breaks.',
        pairedWith: 'inverse-foreground',
      },
      { name: 'inverse-foreground', kind: 'ink', usage: 'Ink on an `inverse` surface.' },
      {
        name: 'overlay',
        kind: 'surface',
        usage:
          'Translucent layer that dims the page behind a dialog or sheet, or an image under a hover action.',
        pairedWith: 'overlay-foreground',
      },
      { name: 'overlay-foreground', kind: 'ink', usage: 'Ink on an `overlay`.' },
      {
        name: 'scrim',
        kind: 'surface',
        usage:
          'Brand tint behind text laid over a photo. Apply it as the `scrim-top` or `scrim-bottom` gradient.',
        pairedWith: 'scrim-foreground',
      },
      { name: 'scrim-foreground', kind: 'ink', usage: 'Ink over a `scrim`.' },
    ],
  },
  {
    title: 'Base aliases',
    description:
      'The names the base primitives read. Each points at a role above; a new component names that role directly.',
    tokens: [
      {
        name: 'background',
        kind: 'surface',
        usage: 'Alias for `surface-canvas`.',
        pairedWith: 'foreground',
      },
    ],
  },
  {
    title: 'Containers',
    description:
      'Raised surfaces. Pair each with its own foreground rather than with `foreground`.',
    tokens: [
      { name: 'card', kind: 'surface', usage: 'Card surface.', pairedWith: 'card-foreground' },
      { name: 'card-foreground', kind: 'ink', usage: 'Ink on a card.' },
      {
        name: 'popover',
        kind: 'surface',
        usage: 'Popover and menu surface.',
        pairedWith: 'popover-foreground',
      },
      { name: 'popover-foreground', kind: 'ink', usage: 'Ink in a popover.' },
    ],
  },
  {
    title: 'Interaction',
    description:
      'The names the base controls read. For new work use `action-*`, `surface-*`, `border-*` and `focus-ring`.',
    tokens: [
      {
        name: 'primary',
        kind: 'surface',
        usage: 'Primary control fill.',
        pairedWith: 'primary-foreground',
      },
      { name: 'primary-foreground', kind: 'ink', usage: 'Ink on a primary control.' },
      {
        name: 'secondary',
        kind: 'surface',
        usage: 'Secondary control fill.',
        pairedWith: 'secondary-foreground',
      },
      { name: 'secondary-foreground', kind: 'ink', usage: 'Ink on a secondary control.' },
      {
        name: 'accent',
        kind: 'surface',
        usage: 'Hover / selected wash.',
        pairedWith: 'accent-foreground',
      },
      { name: 'accent-foreground', kind: 'ink', usage: 'Ink on an accent wash.' },
      { name: 'muted', kind: 'surface', usage: 'Muted surface.', pairedWith: 'muted-foreground' },
      { name: 'muted-foreground', kind: 'ink', usage: 'Ink on a muted surface.' },
      {
        name: 'interaction-neutral',
        kind: 'fill',
        usage: 'Neutral hover/interaction surface; pair with foreground text.',
      },
      {
        name: 'link',
        kind: 'ink',
        usage: 'Inline link text. Ocean, separate from the orange action accent.',
      },
    ],
  },
  ...STATE_FAMILIES.map(({ name, label, usage }): TokenGroup => ({
    title: label,
    description: `${usage} One foreground pairs with all three interaction states. Focus remains the shared focus ring.`,
    tokens: [
      ...['', '-hover', '-active'].map((suffix): ColorToken => ({
        name: `${name}${suffix}`,
        kind: 'surface',
        usage: `${label} ${suffix.slice(1) || 'default'} fill.`,
        pairedWith: `${name}-foreground`,
      })),
      { name: `${name}-foreground`, kind: 'ink', usage: `Ink on every ${name} interaction state.` },
      {
        name: `${name}-border`,
        kind: 'line',
        usage: `${label} boundary${name === 'destructive' ? '; also used on invalid form fields' : ''}.`,
      },
      ...(name === 'promo'
        ? []
        : [
            {
              name: `${name}-surface`,
              kind: 'surface' as const,
              usage: `Quiet ${name} messages, with an icon and explanatory text.`,
              pairedWith: `${name}-strong`,
            },
            {
              name: `${name}-strong`,
              kind: 'ink' as const,
              usage: `${label} text on its quiet surface or the page canvas.`,
            },
          ]),
    ],
  })),
  {
    title: 'Lines',
    description: 'Aliases the base form and focus styles read.',
    tokens: [
      { name: 'input', kind: 'line', usage: 'Form control border.' },
      { name: 'ring', kind: 'line', usage: 'Focus ring.' },
    ],
  },
  {
    title: 'Sidebar',
    description:
      'Neutral hover feedback with orange focus and selected states for portal navigation and menu controls.',
    tokens: [
      {
        name: 'sidebar',
        kind: 'surface',
        usage: 'Sidebar surface.',
        pairedWith: 'sidebar-foreground',
      },
      { name: 'sidebar-foreground', kind: 'ink', usage: 'Sidebar text.' },
      {
        name: 'sidebar-primary',
        kind: 'surface',
        usage: 'Active sidebar item.',
        pairedWith: 'sidebar-primary-foreground',
      },
      { name: 'sidebar-primary-foreground', kind: 'ink', usage: 'Ink on the active item.' },
      {
        name: 'sidebar-accent',
        kind: 'surface',
        usage: 'Sidebar alias of the shared open and selected wash.',
        pairedWith: 'sidebar-accent-foreground',
      },
      {
        name: 'sidebar-accent-foreground',
        kind: 'ink',
        usage: 'Sidebar alias of the shared selected ink.',
      },
      { name: 'sidebar-border', kind: 'line', usage: 'Sidebar divider.' },
      { name: 'sidebar-ring', kind: 'line', usage: 'Sidebar focus ring.' },
    ],
  },
  {
    title: 'Charts',
    description:
      'Ordered categorical series for data marks only — not text backgrounds. Use them in sequence, label data directly, and never rely on colour alone to distinguish a series.',
    tokens: [
      { name: 'chart-1', kind: 'fill', usage: 'Series 1; data marks only.' },
      { name: 'chart-2', kind: 'fill', usage: 'Series 2; data marks only.' },
      { name: 'chart-3', kind: 'fill', usage: 'Series 3; data marks only.' },
      { name: 'chart-4', kind: 'fill', usage: 'Series 4; data marks only.' },
      { name: 'chart-5', kind: 'fill', usage: 'Series 5; data marks only.' },
    ],
  },
]

/** Raw palette. Deliberately has no `--color-*` alias, so no Tailwind utility exists for it. */
export const PRIMITIVE_GROUPS = [
  {
    title: '2026 brand palette',
    description:
      'Official brand-guide values. They preserve brand identity, but are not automatically safe as UI text/background pairs.',
    names: ['bordeaux', 'tangerine', 'ocean', 'night-sky', 'sand', 'sky', 'indigo'],
  },
  {
    title: 'Product derivatives',
    description:
      'Application-only values for accessible interaction, hierarchy and status roles. These extend the brand palette without redefining it.',
    names: [
      'tangerine-deep',
      'tangerine-deeper',
      'tangerine-deepest',
      'ocean-deep',
      'ocean-deeper',
      'ocean-bright',
      'bordeaux-soft',
      'tangerine-soft',
      'surface-muted',
      'neutral-1',
      'neutral-2',
      'neutral-3',
      'neutral-border',
      'neutral-border-hover',
      'success',
      'success-strong',
      'danger',
      'danger-strong',
    ],
  },
] as const

export const PRIMITIVES = PRIMITIVE_GROUPS.flatMap((group) => group.names)

export const DOCUMENTED = new Set(
  TOKEN_GROUPS.flatMap((group) => group.tokens.map((token) => token.name)),
)

export const KIND_BY_NAME = new Map(
  TOKEN_GROUPS.flatMap((group) => group.tokens.map((token) => [token.name, token.kind] as const)),
)

/**
 * Which surface to preview each ink role on, inverted from the `pairedWith` pairings above so the
 * two can never disagree. Showing every ink on the card surface would render sand-on-white as an
 * unreadable smudge and imply the role is broken, when it is simply meant for a brand surface.
 * Inks with no pairing are page-level text and preview on the canvas.
 */
export const INK_SURFACE = new Map<string, string>()
for (const group of TOKEN_GROUPS) {
  for (const token of group.tokens) {
    const ink = token.pairedWith
    if (token.kind !== 'surface' || !ink || KIND_BY_NAME.get(ink) !== 'ink') continue
    if (!INK_SURFACE.has(ink)) INK_SURFACE.set(ink, token.name)
  }
}
