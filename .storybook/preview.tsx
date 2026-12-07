import type { Preview } from '@storybook/nextjs-vite'
import { NextIntlClientProvider } from 'next-intl'

import en from '../src/i18n/messages/en.json'
import fr from '../src/i18n/messages/fr.json'

import '../src/styles/globals.css'
import './preview.css'
import { brandTheme } from './theme'

const catalogues = { en, fr }

const preview: Preview = {
  parameters: {
    // Page presentation owns the canvas: white, for components and Foundations alike.
    backgrounds: { disable: true },
    // Docs pages (autodocs and MDX) wear the same light brand theme as the sidebar.
    docs: { theme: brandTheme },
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
  // No toolbar switches. A story that needs French or the dark theme pins it itself
  // (`globals: { locale: 'fr' }`, `globals: { theme: 'dark' }`); these declarations keep those
  // pins valid without drawing a control.
  globalTypes: {
    locale: { description: 'Portal language' },
    theme: { description: 'Portal theme' },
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
      // The portal's theme is the `dark` class on `<html>` (`ThemeProvider`); here a story's pin
      // or `STORYBOOK_THEME` sets it.
      const root = document.documentElement
      root.classList.toggle('dark', globals.theme === 'dark')
      root.style.colorScheme = globals.theme === 'dark' ? 'dark' : 'light'
      return (
        <NextIntlClientProvider locale={locale} messages={catalogues[locale]} timeZone="UTC">
          <Story />
        </NextIntlClientProvider>
      )
    },
  ],
}

export default preview
