import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Download } from 'lucide-react'
import { expect } from 'storybook/test'

import { Button } from '@/components/ui/button'

import { PageHeader } from './page-header'

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The row at the top of a page's body: an optional title, a line of description and, on the right, the page's actions. The portal's top bar already shows the page title, so most pages pass only a description, actions or both.

**Use it for** a page's introduction line and page-level controls, such as the list download line on Partners and the sort control on Notifications.

**Don't use it for** the heading of a section inside a page; use \`SectionCard\`. For the name, picture and summary at the top of a profile, use \`ProfileHero\`.

**Accessibility** When given, the title is the page's level 1 heading. Below the medium width the actions stack under the text at full width, so nothing is squeezed.
        `,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    description: 'Browse preferred partners by type, destination and programme.',
  },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

/** The usual case: a description only, since the top bar shows the page title. */
export const DescriptionOnly: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('heading')).toBeNull()
    await expect(canvas.getByText(/Browse preferred partners/)).toBeVisible()
  },
}

/** A description can hold a link, as the Partners page does for its downloadable list. */
export const DescriptionWithLink: Story = {
  args: {
    description: (
      <>
        Partners at a glance:{' '}
        <a href="#" className="text-link link-text">
          download the list here
        </a>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'download the list here' })).toBeVisible()
  },
}

/** A page outside the usual shell, or one whose top bar has no title, passes `title`. */
export const WithTitle: Story = {
  args: {
    title: 'Member administration',
    description:
      'Find a member agency or advisor, then open their record to view the portal as them.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Member administration',
    )
  },
}

/** Text on the left, actions on the right from the medium width up; stacked below it. */
export const WithActions: Story = {
  args: {
    description: 'Agreements, statements and forms for your agency.',
    actions: (
      <Button variant="outline">
        <Download aria-hidden="true" />
        Download all
      </Button>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Download all' })).toBeVisible()
  },
}

/** Actions alone, as on Notifications, where the only header content is the sort control. */
export const ActionsOnly: Story = {
  args: {
    description: undefined,
    actions: <Button variant="outline">Mark all as read</Button>,
  },
}

/** Everything at once: title, description and two actions. */
export const TitleDescriptionAndActions: Story = {
  args: {
    title: 'Offers',
    description: 'Exclusive amenities and savings from preferred partners, updated every week.',
    actions: (
      <div className="flex flex-wrap gap-2">
        <Button variant="outline">Export</Button>
        <Button>Add an offer</Button>
      </div>
    ),
  },
}

/** A long description wraps and never pushes the actions off the row. */
export const LongDescription: Story = {
  args: {
    description:
      'Your partner profile is what member agencies and their advisors see when they look for a supplier: your description, destinations, contacts, commission terms, current offers and training. Keep it up to date so advisors can find the right contact and sell your product with confidence, and review it whenever your sales team or your terms change.',
    actions: <Button>Edit profile</Button>,
  },
}
