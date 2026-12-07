import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Separator } from './separator'

const meta = {
  title: 'Layout/Separator',
  component: Separator,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `A thin line that divides content, horizontal by default or vertical with \`orientation\`. It takes the \`border\` colour and fills the width or height of its container.

**Use it for** dividing groups inside one surface: sections of a menu or card, or inline items in a row such as links in a toolbar.

**Don't use it for** spacing or for framing a block. Use the layout gap for space, and \`Card\` or \`SectionCard\` when content needs its own surface.

**Accessibility** It is decorative by default (\`decorative\` is true), so the Radix primitive gives it \`role="none"\` and assistive technology skips it. Pass \`decorative={false}\` only where the division carries meaning; it then has \`role="separator"\`.`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: () => (
    <div className="text-copy-14 w-64">
      <p>Above</p>
      <Separator className="my-3" />
      <p>Below</p>
    </div>
  ),
}

export const Vertical: Story = {
  render: () => (
    <div className="text-copy-14 flex h-6 items-center gap-3">
      <span>Home</span>
      <Separator orientation="vertical" />
      <span>Partners</span>
    </div>
  ),
}
