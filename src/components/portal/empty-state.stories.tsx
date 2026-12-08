import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { CloudOff, FileText, ShieldOff } from 'lucide-react'
import { expect, within } from 'storybook/test'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

import { EmptyState } from './empty-state'

/**
 * The one component for "there is nothing to show here": no results, nothing yet, couldn't load,
 * no access. Pass your own icon, text and actions; don't wrap it in a new component per page.
 *
 * When the state is the whole page body, put it in a `Card` and give the title a `headingLevel`
 * (2 inside the portal shell, 1 on a full-page notice outside it). Inside a list or card, leave
 * `headingLevel` unset so the title stays a paragraph.
 */
const meta = {
  title: 'Feedback & Status/EmptyState',
  component: EmptyState,
  parameters: {
    docs: {
      description: {
        component: `The one component for "there is nothing to show here": no results, nothing yet, couldn't load, no
access. It shows an icon, a title, and an optional description and action.

**Use it for** an empty list or search, a page whose data failed to load (offer "Try again" as a
plain link), and a page the user may not open. Pass your own icon, text and action; don't wrap it
in a new component per page.

**Don't use it for** a route that failed to render (use \`RouteError\`).

**Behaviour** It sits where the content would have been and takes that space. It is ordinary
content: nothing opens, nothing is announced, and it goes when there is something to show.

**Content** The title says which case this is: nothing yet, nothing matched, or could not load. The
description says what the person can do about it. Offer one action at most, such as clearing the
filters or trying again.

**Accessibility** The title is a paragraph by default. When the state is the whole page body, put
it in a \`Card\` and set \`headingLevel\`: 2 inside the portal shell, 1 on a full-page notice outside
it.`,
      },
    },
    layout: 'padded',
    a11y: { test: 'error' },
  },
  tags: ['autodocs'],
  args: {
    title: 'No partners match your filters',
    description: 'Try removing a filter or searching for another name.',
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

/** A list or search with no results. The default icon is a crossed-out magnifier. */
export const NoResults: Story = {}

/**
 * The server couldn't answer: say so and offer "Try again". A plain anchor (a full page load)
 * runs the page's checks again; use this for any page whose data failed to load.
 */
export const CouldNotLoad: Story = {
  args: {
    icon: CloudOff,
    headingLevel: 2,
    title: 'We couldn’t load your profile',
    description:
      'The portal couldn’t reach your profile just now. Nothing has been lost. Try again in a moment.',
    action: (
      <Button asChild>
        <a href="/profile">Try again</a>
      </Button>
    ),
  },
  render: (args) => (
    <Card>
      <CardContent>
        <EmptyState {...args} />
      </CardContent>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent(
      'We couldn’t load your profile',
    )
    await expect(canvas.getByRole('link', { name: 'Try again' })).toHaveAttribute(
      'href',
      '/profile',
    )
  },
}

/** The user may not open this page. Point them somewhere they can go; never offer a retry. */
export const NoAccess: Story = {
  args: {
    icon: ShieldOff,
    headingLevel: 2,
    title: 'You can’t open this page',
    description:
      'Your account doesn’t give you access to this page. If you think it should, contact Ensemble support.',
    action: (
      <Button asChild>
        <a href="/home">Go to your home page</a>
      </Button>
    ),
  },
  render: CouldNotLoad.render,
}

/** `align="start"` puts the icon beside the text, for a narrow section inside a card. */
export const Inline: Story = {
  args: {
    icon: FileText,
    align: 'start',
    title: 'No documents yet',
    description: 'Documents you upload appear here.',
  },
}
