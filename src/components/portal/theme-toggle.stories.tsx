import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'

import { THEME_STORAGE_KEY, ThemeProvider } from '@/components/theme-provider'

import { ThemeToggle } from './theme-toggle'

const meta = {
  title: 'Action/ThemeToggle',
  component: ThemeToggle,
  // The toggle needs the provider the root layout mounts.
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: `Switches the portal between light and dark. Until it is used, the portal follows the device's
setting (\`ThemeProvider\`); a press chooses the other mode and keeps that choice in this browser.
Like \`LanguageToggle\`, it shows what it switches to: a moon on the light portal, a sun on the dark
one.

**Use it for** the theme control in \`PortalHeader\`. It takes no props.

**Don't use it for** any other on/off setting; use \`Switch\` in a form or \`Toggle\` in a toolbar.

**Accessibility** It is an icon-only \`Button\` named by a translated \`aria-label\` ("Switch between
light and dark mode"); both icons are hidden from screen readers. The icons are swapped by the
\`dark\` class in CSS, not by state, so the name stays the same in both modes.`,
      },
    },
    a11y: { test: 'error' },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ThemeToggle>

export default meta
type Story = StoryObj<typeof meta>

/** A moon on the light portal and a sun on the dark one: the icon is the mode a press chooses. */
export const Default: Story = {}

/** A press switches the whole document and keeps the choice; a second press switches back. */
export const SwitchesTheme: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const root = canvasElement.ownerDocument.documentElement
    const storage = canvasElement.ownerDocument.defaultView!.localStorage
    const button = canvas.getByRole('button', { name: 'Switch between light and dark mode' })
    const startedDark = root.classList.contains('dark')

    await userEvent.click(button)
    await waitFor(() => expect(root.classList.contains('dark')).toBe(!startedDark))
    await expect(storage.getItem(THEME_STORAGE_KEY)).toBe(startedDark ? 'light' : 'dark')

    await userEvent.click(button)
    await waitFor(() => expect(root.classList.contains('dark')).toBe(startedDark))

    // Leave the next story as this one found the document: no saved choice.
    storage.removeItem(THEME_STORAGE_KEY)
  },
}

/** In French. */
export const French: Story = { globals: { locale: 'fr' } }
