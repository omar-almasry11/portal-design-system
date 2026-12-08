import { create } from 'storybook/theming/create'

/*
 * The Storybook chrome (sidebar, toolbar, docs pages) in the Ensemble brand, light.
 *
 * Storybook's own UI is a separate document from the stories, so it cannot read the CSS
 * variables in `tokens/theme.css`. Each value below is therefore a copy of one token,
 * named beside it. This file styles the documentation only; it is never a source for a
 * component, and a palette change in `theme.css` is repeated here by hand.
 */
const palette = {
  bordeaux: '#542638', // --palette-bordeaux
  sand: '#edebe4', // --palette-sand
  nightSky: '#262c3c', // --palette-night-sky
  action: '#be4c0e', // --palette-tangerine-deep, the accessible Tangerine used for actions
  surfaceMuted: '#f4f3f1', // --palette-surface-muted
  neutral1: '#5c5c77', // --palette-neutral-1
  neutral3: '#e7e7e7', // --palette-neutral-3
  borderHover: '#c3c3cb', // --palette-neutral-border-hover
  white: '#ffffff', // --surface-raised
}

export const brandTheme = create({
  base: 'light',

  brandTitle: 'Ensemble Member Portal design system',
  brandUrl: './',
  brandImage: './storybook-assets/member-portal-logo.svg',
  brandTarget: '_self',

  // Selected sidebar item, active tab and links: the brand pair (Sand on Bordeaux).
  colorPrimary: palette.action,
  colorSecondary: palette.bordeaux,

  appBg: palette.surfaceMuted,
  appContentBg: palette.white,
  appPreviewBg: palette.white,
  appBorderColor: palette.neutral3,
  appBorderRadius: 10,

  fontBase: '"Inter", ui-sans-serif, system-ui, -apple-system, sans-serif',
  fontCode: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',

  textColor: palette.nightSky,
  textInverseColor: palette.sand,
  textMutedColor: palette.neutral1,

  barBg: palette.white,
  barTextColor: palette.neutral1,
  barHoverColor: palette.bordeaux,
  barSelectedColor: palette.bordeaux,

  buttonBg: palette.white,
  buttonBorder: palette.borderHover,
  booleanBg: palette.surfaceMuted,
  booleanSelectedBg: palette.white,

  inputBg: palette.white,
  inputBorder: palette.borderHover,
  inputTextColor: palette.nightSky,
  inputBorderRadius: 8,
})

// The dark roles of `tokens/theme.css`, copied the same way.
const dark = {
  canvas: '#1a1f2b', // --surface-canvas
  raised: '#222836', // --surface-raised
  hover: '#2e3546', // --surface-hover
  active: '#3a4256', // --surface-active
  foreground: '#f5f5f4', // --foreground
  tertiary: '#a3a3b7', // --foreground-tertiary
  border: '#76768b', // --border
  action: '#ef5e17', // --action (--palette-tangerine)
  actionInk: '#f47a42', // --action-ink
}

/** The docs pages when the toolbar's theme is Dark. The sidebar and toolbar stay light. */
export const brandDarkTheme = create({
  base: 'dark',

  brandTitle: 'Ensemble Member Portal design system',
  brandUrl: './',
  brandImage: './storybook-assets/member-portal-logo.svg',
  brandTarget: '_self',

  colorPrimary: dark.action,
  colorSecondary: dark.actionInk,

  appBg: dark.canvas,
  appContentBg: dark.raised,
  appPreviewBg: dark.canvas,
  appBorderColor: dark.active,
  appBorderRadius: 10,

  fontBase: '"Inter", ui-sans-serif, system-ui, -apple-system, sans-serif',
  fontCode: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',

  textColor: dark.foreground,
  textInverseColor: dark.canvas,
  textMutedColor: dark.tertiary,

  barBg: dark.raised,
  barTextColor: dark.tertiary,
  barHoverColor: dark.foreground,
  barSelectedColor: dark.actionInk,

  buttonBg: dark.raised,
  buttonBorder: dark.border,
  booleanBg: dark.canvas,
  booleanSelectedBg: dark.active,

  inputBg: dark.raised,
  inputBorder: dark.border,
  inputTextColor: dark.foreground,
  inputBorderRadius: 8,
})
