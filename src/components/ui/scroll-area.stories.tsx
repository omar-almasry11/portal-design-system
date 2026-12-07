import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ScrollArea, ScrollBar } from './scroll-area'

const meta = {
  title: 'Layout/ScrollArea',
  component: ScrollArea,
  subcomponents: { ScrollBar },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `A fixed-size region whose content scrolls inside it, with a brand-coloured scrollbar in place of the browser's own. \`ScrollBar\` is its part, vertical by default.

**Use it for** a long list inside a bounded surface, such as a menu, a popover or a panel, where the page itself should not grow.

**Don't use it for** the page body, which scrolls with the document, or to shorten a long list of records; use \`Pagination\` for those.

**Accessibility** Radix keeps the browser's native scrolling, so wheel, touch and keyboard scrolling work as they do elsewhere. The viewport shows a focus ring when it takes keyboard focus. Give the region a height through \`className\`, or it never scrolls.`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ScrollArea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <ScrollArea className="text-copy-14 h-48 w-64 rounded-md border p-4">
      <div className="flex flex-col gap-2">
        {Array.from({ length: 30 }).map((_, i) => (
          <span key={i}>Notification #{i + 1}</span>
        ))}
      </div>
    </ScrollArea>
  ),
}
