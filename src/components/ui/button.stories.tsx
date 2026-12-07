import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Plane } from 'lucide-react'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { Pencil, UserPen } from '@/lib/icons/lucide-icon-data'
import { Button } from './button'
import { MorphButtonIcon } from './morph-button-icon'

const meta = {
  title: 'Action/Button',
  component: Button,
  parameters: {
    docs: {
      description: {
        component: `The portal's button: one pill-shaped control for every action. \`default\` is the primary call to
action, \`secondary\` the second choice beside it, \`outline\` a neutral dismiss such as Cancel, and
\`destructive\` an action that loses data.

**Use it for** saving a form, opening a dialog, a card's call to action and icon-only controls.
With \`asChild\` it styles a link as a button.

**Don't use it for** a state that stays pressed (use \`Toggle\`), or an email, phone number or
website shown as a link (use \`ContactLink\`).

**Accessibility** It renders a native \`<button>\`, so Enter and Space activate it, and keyboard
focus draws a ring. An icon-only button has no text, so give it an \`aria-label\`. With \`asChild\`
the child keeps its own semantics: a link stays a link.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'outline', 'ghost', 'link', 'destructive'],
    },
    size: {
      control: 'select',
      options: ['default', 'xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'],
    },
    disabled: { control: 'boolean' },
  },
  args: { children: 'Save changes' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Secondary: Story = { args: { variant: 'secondary', children: 'View details' } }
export const Outline: Story = { args: { variant: 'outline', children: 'Cancel' } }
export const Ghost: Story = { args: { variant: 'ghost', children: 'Skip for now' } }
export const Link: Story = { args: { variant: 'link', children: 'View all partners' } }
export const Destructive: Story = { args: { variant: 'destructive', children: 'Delete offer' } }

export const Large: Story = { args: { size: 'lg', children: 'Get started' } }
export const Small: Story = { args: { size: 'sm', children: 'Edit profile' } }

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Plane />
        Book now
      </>
    ),
  },
}

export const WithMorphIcon: Story = {
  render: () => (
    <Button size="xs" variant="secondary" asChild>
      <a href="#edit-profile">
        <MorphButtonIcon
          icon={Pencil}
          activeIcon={UserPen}
          size={16}
          className="size-4"
          prefersReducedMotion={false}
        />
        Edit profile
      </a>
    </Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const link = canvas.getByRole('link', { name: 'Edit profile' })
    const path = link.querySelector('path')
    const restingPath = path?.getAttribute('d')

    expect(path).toBeInTheDocument()
    await userEvent.hover(link)
    await waitFor(() => expect(path).not.toHaveAttribute('d', restingPath))
  },
}

export const IconOnly: Story = {
  args: {
    size: 'icon',
    'aria-label': 'Book flight',
    children: <Plane />,
  },
}

export const Disabled: Story = { args: { disabled: true } }
