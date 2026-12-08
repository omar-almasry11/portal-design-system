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
