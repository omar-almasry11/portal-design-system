import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { ContactLink } from './contact-link'

/** An email, phone or website value as a link, the same on every profile and detail page. */
const meta = {
  title: 'Action/ContactLink',
  component: ContactLink,
  parameters: {
    docs: {
      description: {
        component: `An email address, phone number or website shown as a link, the same way on every profile and
detail page. \`email\` opens the mail app, \`phone\` dials (with the extension when given), and \`url\`
opens in a new tab and shows the address without its \`https://\`.

**Use it for** contact values on the profile, agency and partner pages. Pass \`label\` to show other
text, such as a translated "ext." line.

**Don't use it for** a call to action; use \`Button\` (with \`asChild\` around a link).

**Accessibility** It renders a native link, so it is reachable with Tab and named by its visible
text. The phone extension is part of the \`tel:\` address, so a label such as "ext. 12" is display
text only.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: { type: 'email', value: 'hello@example.com' },
} satisfies Meta<typeof ContactLink>

export default meta
type Story = StoryObj<typeof meta>

export const Email: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link')).toHaveAttribute(
      'href',
      'mailto:hello@example.com',
    )
  },
}

/** Dials the digits only; an extension is dialled after the number. */
export const Phone: Story = {
  args: {
    type: 'phone',
    value: '(555) 010-2040',
    extension: '12',
    label: '(555) 010-2040 ext. 12',
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link')).toHaveAttribute(
      'href',
      'tel:5550102040;ext=12',
    )
  },
}

/** Opens in a new tab and shows the address without `https://`. */
export const Website: Story = {
  args: { type: 'url', value: 'https://www.example.com' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'www.example.com' })
    await expect(link).toHaveAttribute('target', '_blank')
  },
}
