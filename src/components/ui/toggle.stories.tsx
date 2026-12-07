import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Star } from 'lucide-react'

import { Toggle } from './toggle'

/** A button that stays pressed. For a set of them, use `ToggleGroup`. */
const meta = {
  title: 'Action/Toggle',
  component: Toggle,
  parameters: {
    docs: {
      description: {
        component: `A button that stays pressed: one on/off state that takes effect at once. It wraps the Radix Toggle
and comes in a plain and an \`outline\` variant and three sizes.

**Use it for** a single formatting or view option, such as the bold, italic and list buttons in
the rich text editor's toolbar.

**Don't use it for** a set of options where one is chosen (use \`ToggleGroup\`), a setting in a form
(use \`Switch\`), or an action that does not stay on (use \`Button\`).

**Accessibility** Radix renders a \`<button>\` with \`aria-pressed\`, so screen readers announce the
on and off state; Enter and Space switch it. The pressed state also changes the surface and
border, not only the text colour. An icon-only toggle needs an \`aria-label\`.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    'aria-label': 'Feature this item',
    children: (
      <>
        <Star aria-hidden />
        Featured
      </>
    ),
  },
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Outline: Story = { args: { variant: 'outline' } }

export const Pressed: Story = { args: { variant: 'outline', defaultPressed: true } }

export const Disabled: Story = { args: { variant: 'outline', disabled: true } }
