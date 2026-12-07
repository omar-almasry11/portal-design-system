import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ProgressRing } from './progress-ring'

const meta = {
  title: 'Feedback & Status/ProgressRing',
  component: ProgressRing,
  parameters: {
    docs: {
      description: {
        component: `A radial progress indicator: a ring that fills clockwise to a value from 0 to 100, with the
percentage in its centre. \`size\` and \`strokeWidth\` set its dimensions, and \`children\` replace the
centre text.

**Use it for** a single headline percentage in a small space, such as the completed share of the
Getting Started checklist and the Revenue Management targets.

**Don't use it for** a bar, or progress shown in a row or beside a scale (use \`Progress\`).

**Accessibility** The ring is an image named with the rounded percentage, for example "65%"; it is
not a \`progressbar\`. Values outside 0 to 100 are clamped. Custom \`children\` are read as well as
the image name, so keep the two consistent, and say in nearby text what the percentage measures.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: { value: 65 },
} satisfies Meta<typeof ProgressRing>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithLabel: Story = {
  args: { value: 40, size: 120 },
  render: (args) => (
    <ProgressRing {...args}>
      <div className="text-center">
        <div className="text-heading-20 font-semibold">40%</div>
        <div className="text-muted-foreground text-copy-14">Profile</div>
      </div>
    </ProgressRing>
  ),
}
