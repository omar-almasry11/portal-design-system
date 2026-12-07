import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Label } from './label'
import { Switch } from './switch'

const meta = {
  title: 'Form Controls/Switch',
  component: Switch,
  parameters: {
    docs: {
      description: {
        component: `An on/off control for a setting, built on the Radix switch. The consent preference centre uses it for each cookie category. It comes in two sizes, \`default\` and \`sm\`.

**Use it for** a single setting that is either on or off, where the label alone says what "on" means, such as "Email notifications".

**Don't use it for** a choice that is one field among others in a form (use \`Checkbox\`) or for picking one of several options (use \`RadioGroup\`).

**Accessibility** Radix renders a button with \`role="switch"\` and \`aria-checked\`; Space and Enter toggle it. Name it with a \`Label\` whose \`htmlFor\` is the switch's \`id\`, or with \`aria-label\`. The thumb does not slide under \`prefers-reduced-motion\`.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithLabel: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Switch id="notify" defaultChecked />
      <Label htmlFor="notify">Email notifications</Label>
    </div>
  ),
}
