import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Checkbox } from './checkbox'
import { Input } from './input'
import { Label, RequiredMarker } from './label'

/** The name of a form control. Always point it at its control with `htmlFor`. */
const meta = {
  title: 'Form Controls/Label',
  component: Label,
  subcomponents: { RequiredMarker },
  parameters: {
    docs: {
      description: {
        component: `The visible name of a form control, built on the Radix label. \`required\` adds the shared red asterisk (\`RequiredMarker\`) after the text; forms built with \`EntityForm\` add it from a field's \`required\` flag.

**Use it for** naming an \`Input\`, \`Textarea\`, \`Select\`, \`Checkbox\`, \`Switch\` or \`RadioGroupItem\`. Always point it at its control with \`htmlFor\`.

**Don't use it for** a heading above a group of fields, or as the only name of a \`Combobox\` or \`DateField\`: their trigger is a button, which a label does not name, so they also need \`aria-label\`.

**Accessibility** It renders a native \`<label>\`. The asterisk is hidden from assistive technology (\`aria-hidden\`); put \`required\` on the control as well so it is announced. A disabled control dims its label.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

export const ForATextField: Story = {
  render: () => (
    <div className="w-72 space-y-2">
      <Label htmlFor="label-email">Email</Label>
      <Input id="label-email" type="email" placeholder="name@example.com" />
    </div>
  ),
}

/**
 * A required field: `required` adds the shared red asterisk after the text. Put `required` on the
 * control too, so assistive tech announces it (the asterisk itself is hidden from them). Forms
 * built with `EntityForm` add this automatically from a field's `required` flag, along with the
 * "* Required field" key above the first section.
 */
export const Required: Story = {
  render: () => (
    <div className="w-72 space-y-2">
      <Label htmlFor="label-first-name" required>
        First name
      </Label>
      <Input id="label-first-name" required />
    </div>
  ),
}

/** Beside a choice control; a disabled control dims its label too. */
export const ForAChoice: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Checkbox id="label-directory" defaultChecked />
        <Label htmlFor="label-directory">Include in directory</Label>
      </div>
      <div className="flex items-center gap-3">
        <Checkbox id="label-disabled" disabled />
        <Label htmlFor="label-disabled">Unavailable option</Label>
      </div>
    </div>
  ),
}
