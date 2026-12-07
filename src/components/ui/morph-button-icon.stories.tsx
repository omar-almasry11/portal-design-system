import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'

import { Pencil, Save, Share2, Upload, UserPen } from '@/lib/icons/lucide-icon-data'

import { Button } from './button'
import { MorphButtonIcon } from './morph-button-icon'

const meta = {
  title: 'Action/MorphButtonIcon',
  component: MorphButtonIcon,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
An icon inside a \`Button\` that changes shape while the button is hovered or has keyboard focus. The portal uses it on the edit buttons of the profile, agency and partner profile pages.

**Use it for** the icon of a button whose action deserves a small cue, such as the pencil of "Edit profile".

**Don't use it for** an icon that follows open or closed state (use \`MorphExpandIcon\`), or for an icon outside a \`Button\`: it reads hover and focus from the nearest button.

**Accessibility** The icon is hidden from assistive technology, so the button needs visible text or an \`aria-label\`. It reacts to keyboard focus as well as hover, stays at rest in a disabled button, and swaps without animation when the reader prefers reduced motion.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { icon: Pencil, activeIcon: UserPen, prefersReducedMotion: false },
  argTypes: { icon: { control: false }, activeIcon: { control: false } },
} satisfies Meta<typeof MorphButtonIcon>

export default meta
type Story = StoryObj<typeof meta>

/** At rest it shows `icon`; hover or focus the button and it becomes `activeIcon`. */
export const Default: Story = {
  render: (args) => (
    <Button variant="secondary">
      <MorphButtonIcon {...args} />
      Edit profile
    </Button>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Edit profile' })
    const path = button.querySelector('path')
    const resting = path?.getAttribute('d')
    await expect(path).toBeInTheDocument()

    await userEvent.hover(button)
    await waitFor(() => expect(path).not.toHaveAttribute('d', resting))

    await userEvent.unhover(button)
    await waitFor(() => expect(path).toHaveAttribute('d', resting))
  },
}

/** Keyboard focus counts as much as hover. */
export const OnKeyboardFocus: Story = {
  args: { icon: Upload, activeIcon: Share2 },
  render: (args) => (
    <Button variant="outline">
      <MorphButtonIcon {...args} />
      Share offer
    </Button>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Share offer' })
    const path = button.querySelector('path')
    const resting = path?.getAttribute('d')

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await waitFor(() => expect(path).not.toHaveAttribute('d', resting))
  },
}

/** In a `Button` drawn as a link with `asChild`, as the profile pages use it. */
export const InALink: Story = {
  render: (args) => (
    <Button size="sm" variant="secondary" asChild>
      <a href="#edit-agency">
        <MorphButtonIcon {...args} className="size-4" />
        Edit agency
      </a>
    </Button>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Edit agency' })
    const path = link.querySelector('path')
    const resting = path?.getAttribute('d')

    await userEvent.hover(link)
    await waitFor(() => expect(path).not.toHaveAttribute('d', resting))
  },
}

/** In a disabled button the icon stays at rest. */
export const InADisabledButton: Story = {
  args: { icon: Save, activeIcon: Upload },
  render: (args) => (
    <Button disabled>
      <MorphButtonIcon {...args} />
      Save changes
    </Button>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  },
}

/** With reduced motion the icon still swaps on hover, without the animation between shapes. */
export const ReducedMotion: Story = {
  args: { prefersReducedMotion: true },
  render: Default.render,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Edit profile' })
    const resting = button.querySelector('path')?.getAttribute('d')

    await userEvent.hover(button)
    await waitFor(() => expect(button.querySelector('path')).not.toHaveAttribute('d', resting))
  },
}
