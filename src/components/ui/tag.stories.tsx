import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Check, Star } from 'lucide-react'

import { Tag } from './tag'

const meta = {
  title: 'Content/Tag',
  component: Tag,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A small text chip that labels a record with a category, a status, an attribute or a promotion. It has nine variants, two sizes, an optional status dot and an optional remove button.

**Use it for** a partner's category, a user's status in the admin table, an "Urgent" marker beside a title, and removable filter pills (pass \`onRemove\`).

**Don't use it for** a partner designation such as Strategic Partner: use \`Badge\`, the branded SVG lockup.

**Accessibility** A plain tag is a \`span\` and is not focusable. With \`onRemove\` it gains a \`button\` named by \`removeLabel\` (default "Remove"), so pass a label that names the value, such as "Remove Hotel". The status dot is hidden from screen readers, so the text must carry the status.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { children: 'Cruise' },
} satisfies Meta<typeof Tag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** All semantic variants — default, secondary, status, accent, promo, outline, ghost and link. */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag>Default</Tag>
      <Tag variant="secondary">Secondary</Tag>
      <Tag variant="success">Success</Tag>
      <Tag variant="destructive">Urgent</Tag>
      <Tag variant="accent">Accent</Tag>
      <Tag variant="promo">Partner of the Month</Tag>
      <Tag variant="outline">Outline</Tag>
      <Tag variant="ghost">Ghost</Tag>
      <Tag variant="link">Link</Tag>
    </div>
  ),
}

/** Two sizes: `sm` (default) and `md`. */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Tag size="sm" variant="secondary">
        Small
      </Tag>
      <Tag size="md" variant="secondary">
        Medium
      </Tag>
    </div>
  ),
}

/** A leading status dot, tinted to the tag's text color. */
export const WithDot: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Tag dot variant="success">
        Active
      </Tag>
      <Tag dot variant="secondary">
        Pending
      </Tag>
      <Tag dot variant="destructive">
        Suspended
      </Tag>
    </div>
  ),
}

/** Icons render as children and are auto-sized per tag size. */
export const WithIcon: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Tag variant="success">
        <Check />
        Verified
      </Tag>
      <Tag variant="promo">
        <Star />
        Featured
      </Tag>
    </div>
  ),
}

/** Removable pill — pass `onRemove` for a trailing ✕ (used by TagInput / FilterPills). */
export const Removable: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag variant="secondary" onRemove={() => {}} removeLabel="Remove Hotel">
        Hotel
      </Tag>
      <Tag variant="secondary" onRemove={() => {}} removeLabel="Remove Cruise">
        Cruise
      </Tag>
      <Tag variant="outline" onRemove={() => {}} removeLabel="Remove North America">
        North America
      </Tag>
    </div>
  ),
}

/** As a link — `asChild` slots the styles onto an anchor (hover underline for `link`). */
export const AsLink: Story = {
  render: () => (
    <Tag asChild variant="secondary">
      <a href="#">View offers</a>
    </Tag>
  ),
}
