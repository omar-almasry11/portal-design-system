import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Checkbox } from './checkbox'
import { Label } from './label'

/** An on/off choice inside a form. For a setting that applies at once, use `Switch`. */
const meta = {
  title: 'Form Controls/Checkbox',
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component: `An on/off choice inside a form, built on the Radix checkbox. The portal uses it for consent boxes, the filter lists of \`SearchFilterBar\` and the options of a multiple \`Combobox\`.

**Use it for** a choice that is saved with the rest of the form, or for ticking several items in a list.

**Don't use it for** a setting that applies at once (use \`Switch\`) or for picking exactly one of a few options (use \`RadioGroup\`).

**Accessibility** Radix renders a button with \`role="checkbox"\` that Space toggles. Name it with a \`Label\` whose \`htmlFor\` is the checkbox's \`id\`, or with \`aria-label\` when there is no visible label. \`aria-invalid\` draws the error border. A disabled checkbox keeps its checked state.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: { 'aria-label': 'Include in directory' },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = { args: { defaultChecked: true } }

export const WithLabel: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Checkbox id="directory" {...args} aria-label={undefined} />
      <Label htmlFor="directory">Include in directory</Label>
    </div>
  ),
}

export const Invalid: Story = { args: { 'aria-invalid': true } }

export const Disabled: Story = { args: { disabled: true, defaultChecked: true } }
