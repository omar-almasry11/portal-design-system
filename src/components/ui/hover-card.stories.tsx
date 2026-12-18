import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card'

const meta = {
  title: 'Overlay/HoverCard',
  component: HoverCard,
  subcomponents: { HoverCardTrigger, HoverCardContent },
  parameters: {
    docs: {
      description: {
        component: `A small card that appears beside a link while the pointer rests on it, built on the Radix Hover
Card. No portal page uses it yet.

**Use it for** a preview of what is behind a link, where the linked page gives the same
information in full.

**Don't use it for** anything a reader needs or can act on (use \`Popover\` or \`Dialog\`), or for a
short label on a control (use \`Tooltip\`).

**Accessibility** The card opens on pointer hover and when the trigger receives keyboard focus,
but Radix builds it as a preview for sighted users: it is not announced to screen readers and its
content cannot be reached with Tab. Never put information or controls in it that are not available
elsewhere.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof HoverCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger href="#partner" className="text-link link-hover-underline">
        Riverwyn Waterways
      </HoverCardTrigger>
      <HoverCardContent className="text-copy-14">
        Award-winning river cruise line — 25+ ships across Europe, Asia, and Africa.
      </HoverCardContent>
    </HoverCard>
  ),
}
