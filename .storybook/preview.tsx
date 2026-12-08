import { useSyncExternalStore } from 'react'
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks'
import type { Preview } from '@storybook/nextjs-vite'
import { NextIntlClientProvider } from 'next-intl'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import { addons } from 'storybook/preview-api'

import en from '../src/i18n/messages/en.json'
import fr from '../src/i18n/messages/fr.json'

import '../src/styles/globals.css'
import './preview.css'
import { brandDarkTheme, brandTheme } from './theme'

const catalogues = { en, fr }

type PortalTheme = 'light' | 'dark'

/*
 * The theme picked in the toolbar. The portal's theme is the `dark` class on `<html>`
 * (`ThemeProvider`); here the toolbar, a story's pin or `STORYBOOK_THEME` sets it. It is applied
 * from the channel as well as from the story decorator, so a written page with no story on it
 * (Getting Started, the guides) follows the toolbar too.
 */
const themeListeners = new Set<() => void>()
let currentTheme: PortalTheme =
  import.meta.env.STORYBOOK_THEME === 'dark' ||
  /[?&]globals=[^&]*theme:dark/.test(decodeURIComponent(window.location.search))
    ? 'dark'
    : 'light'

function applyTheme(theme: unknown) {
  const next: PortalTheme = theme === 'dark' ? 'dark' : 'light'
  const root = document.documentElement
  root.classList.toggle('dark', next === 'dark')
  root.style.colorScheme = next
  if (next === currentTheme) return
  currentTheme = next
  for (const listener of themeListeners) listener()
}

applyTheme(currentTheme)
const channel = addons.getChannel()
const onGlobals = ({ globals }: { globals?: { theme?: unknown } }) => {
  if (globals?.theme) applyTheme(globals.theme)
}
channel.on(SET_GLOBALS, onGlobals)
channel.on(GLOBALS_UPDATED, onGlobals)

function subscribeToTheme(listener: () => void) {
  themeListeners.add(listener)
  return () => themeListeners.delete(listener)
}

/** Docs pages (autodocs and MDX) wear the brand theme that matches the toolbar's choice. */
function ThemedDocsContainer(props: React.PropsWithChildren<DocsContainerProps>) {
  const theme = useSyncExternalStore(subscribeToTheme, () => currentTheme)
  return <DocsContainer {...props} theme={theme === 'dark' ? brandDarkTheme : brandTheme} />
}

const preview: Preview = {
  parameters: {
    // Page presentation owns the canvas: white, for components and Foundations alike.
    backgrounds: { disable: true },
    // Docs pages (autodocs and MDX) wear the brand theme, light or dark as the toolbar says.
    docs: { container: ThemedDocsContainer },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
  },

  // Every story renders inside the same next-intl provider the portal layout supplies, in the
  // locale picked from the toolbar (or a story's `globals.locale`), so a component is
  // reviewed and tested in both languages.
  // The toolbar switches the theme, so every component, token page and guide can be read in
  // light and in dark. There is no language switch: a story that needs French pins it itself
  // (`globals: { locale: 'fr' }`), and the declaration keeps that pin valid without a control.
  globalTypes: {
    locale: { description: 'Portal language' },
    theme: {
      description: 'Portal theme',
      toolbar: {
        title: 'Theme',
        icon: 'sun',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  // `STORYBOOK_THEME=dark` starts every story dark, which is how the story tests check contrast
  // in the dark theme: `STORYBOOK_THEME=dark pnpm exec storybook tools test run`.
  initialGlobals: {
    locale: 'en',
    theme: import.meta.env.STORYBOOK_THEME === 'dark' ? 'dark' : 'light',
  },
  decorators: [
    (Story, { globals }) => {
      const locale = globals.locale === 'fr' ? 'fr' : 'en'
      // A story's own pin (`globals: { theme: 'dark' }`) reaches the page here.
      applyTheme(globals.theme)
      return (
        <NextIntlClientProvider locale={locale} messages={catalogues[locale]} timeZone="UTC">
          <Story />
        </NextIntlClientProvider>
      )
    },
  ],
}

export default preview
