import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Input } from './input'
import { Label } from './label'

/** A single-line text field. Pair it with a `Label`; every state is also on Patterns › Form controls. */
const meta = {
  title: 'Form Controls/Input',
  component: Input,
  parameters: {
    docs: {
      description: {
        component: `A single-line text field, the base of most portal form fields. \`FieldRenderer\` draws it for text, email, link, phone, number and social fields, and \`TagInput\`, \`VideoUrlList\` and the search bars are built on it.

**Use it for** one line of typed text: a name, an email address, a link, a count.

**Don't use it for** several lines of text (use \`Textarea\`), formatted text (use \`RichTextEditor\`) or a choice from a list (use \`Select\` or \`Combobox\`).

**Accessibility** It is a native \`<input>\`: pair it with a \`Label\` whose \`htmlFor\` is the input's \`id\`, or pass \`aria-label\` when there is no visible label. \`aria-invalid\` draws the error border, which stays while the field has focus. A disabled field keeps its value. Every state is also on Patterns › Form controls.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: { placeholder: 'Enter agency name', 'aria-label': 'Agency name' },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithLabel: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="agency-name">Agency name</Label>
      <Input id="agency-name" {...args} aria-label={undefined} />
    </div>
  ),
}

/** `aria-invalid` draws the error border, which stays while the field has focus. */
export const Invalid: Story = { args: { 'aria-invalid': true } }

/** A disabled field keeps its value. */
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Northwind Travel' } }
