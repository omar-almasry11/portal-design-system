import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { ImageIcon } from 'lucide-react'

import { AspectRatio } from './aspect-ratio'

const meta = {
  title: 'Layout/AspectRatio',
  component: AspectRatio,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `A box that keeps a fixed width-to-height \`ratio\` at any width, so the space for media is held before the media loads. A thin wrapper over the Radix primitive.

**Use it for** embedded media whose size comes from its container: \`VideoFrame\` and \`MapEmbed\` are built on it. It also suits a photo or placeholder that must hold a shape such as 16:9.

**Don't use it for** a card's media area; \`ContentCard\` and \`MediaBox\` already size theirs.

**Accessibility** It renders plain \`div\` wrappers with no role and no name. The content inside carries the semantics: give an image its \`alt\` and an \`iframe\` its \`title\`.`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof AspectRatio>

export default meta
type Story = StoryObj<typeof meta>

export const Video: Story = {
  render: () => (
    <div className="w-80">
      <AspectRatio
        ratio={16 / 9}
        className="bg-muted text-muted-foreground flex items-center justify-center rounded-lg"
      >
        <ImageIcon className="size-6" />
      </AspectRatio>
    </div>
  ),
}
