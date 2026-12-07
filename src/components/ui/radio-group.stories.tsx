import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Label } from './label'
import { RadioGroup, RadioGroupItem } from './radio-group'

const meta = {
  title: 'Form Controls/RadioGroup',
  component: RadioGroup,
  subcomponents: { RadioGroupItem },
  parameters: {
    docs: {
      description: {
        component: `A set of options of which exactly one is chosen, built on the Radix radio group. \`RadioGroup\` holds the value; each option is a \`RadioGroupItem\` with its own \`Label\`.

**Use it for** two to about five options that should all be visible at once, such as an account type of member, partner or admin.

**Don't use it for** a longer list (use \`Select\`, or \`Combobox\` when it needs a search), a single on/off choice (use \`Checkbox\`) or a setting that applies at once (use \`Switch\`).

**Accessibility** Radix renders \`role="radiogroup"\` with a \`role="radio"\` button per item. The group is one stop in the tab order; the arrow keys move between the items and choose the one they land on. Name each item with a \`Label\` whose \`htmlFor\` is the item's \`id\`.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <RadioGroup defaultValue="member" className="flex flex-col gap-2">
      {['member', 'partner', 'admin'].map((v) => (
        <div key={v} className="flex items-center gap-2">
          <RadioGroupItem value={v} id={v} />
          <Label htmlFor={v} className="capitalize">
            {v}
          </Label>
        </div>
      ))}
    </RadioGroup>
  ),
}
