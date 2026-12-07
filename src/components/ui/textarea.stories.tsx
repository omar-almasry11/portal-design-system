import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Label } from './label'
import { Textarea } from './textarea'

/** A multi-line text field that grows with its content. Every state is also on Patterns › Form controls. */
const meta = {
  title: 'Form Controls/Textarea',
  component: Textarea,
  parameters: {
    docs: {
      description: {
        component: `A multi-line text field that grows with its content. \`FieldRenderer\` draws it for a \`textarea\` field, such as a profile's alert message.

**Use it for** plain text that may run to several lines: notes, a short message, a description with no formatting.

**Don't use it for** a single line (use \`Input\`) or for text that needs bold, lists or links (use \`RichTextEditor\`).

**Accessibility** It is a native \`<textarea>\`: pair it with a \`Label\` whose \`htmlFor\` is the textarea's \`id\`, or pass \`aria-label\` when there is no visible label. \`aria-invalid\` draws the error border. A disabled field keeps its value. Every state is also on Patterns › Form controls.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: { placeholder: 'Add notes', 'aria-label': 'Notes' },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithLabel: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="notes">Notes</Label>
      <Textarea id="notes" {...args} aria-label={undefined} />
    </div>
  ),
}

export const Invalid: Story = { args: { 'aria-invalid': true } }

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Preferred contact by email.' },
}
