import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { Card, CardContent } from '@/components/ui/card'

import { ExpandableText } from './expandable-text'

const longBio = (
  <p className="text-copy-14">
    Harbourline Travel has planned river cruises, rail journeys and family safaris for clients
    across the Maritimes since 1998. Our eight advisors each specialise in a region, from the Douro
    valley to the Okavango delta, and travel there every year to visit the hotels and ships we
    recommend. We work with a small circle of preferred partners so that every client is known by
    name before they arrive, and we stay on call for the whole trip. Ask us about small-ship
    expeditions, multi-generation villas and slow itineraries by train.
  </p>
)

const meta = {
  title: 'Content/ExpandableText',
  component: ExpandableText,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
Collapses long copy to a set number of lines with a "View more" control, and "View less" once open. It measures the content, so text that already fits shows no control at all.

**Use it for** descriptions of unknown length in a tight space, such as the agency summary in the profile hero and a partner's description on its profile.

**Don't use it for** hiding a whole section behind a heading; use \`Accordion\`. A one-line label that must not wrap needs the \`truncate\` class, not this.

**Accessibility** The control is a real \`button\` with \`aria-expanded\`, worked with Enter or Space. Collapsed text is only clipped, so it stays in the page for screen readers. The inline "...." before "View more" is hidden from them.
        `,
      },
    },
  },
  tags: ['autodocs'],
  args: { children: longBio, lines: 3 },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ExpandableText>

export default meta
type Story = StoryObj<typeof meta>

/** Long copy clipped to three lines. "View more" opens it and "View less" closes it again. */
export const Collapsed: Story = {
  play: async ({ canvas, userEvent }) => {
    const more = await canvas.findByRole('button', { name: 'View more' })
    await expect(more).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(more)
    const less = canvas.getByRole('button', { name: 'View less' })
    await expect(less).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(less)
    await expect(canvas.getByRole('button', { name: 'View more' })).toBeVisible()
  },
}

/** Copy that fits within the lines is shown whole, with no control. */
export const ShortText: Story = {
  args: {
    children: <p className="text-copy-14">River cruise and rail specialists, based in Halifax.</p>,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** `lines` sets where the copy is clipped: two lines, as in the profile hero. */
export const TwoLines: Story = { args: { lines: 2 } }

/**
 * `ellipsisBeforeToggle` puts ".... View more" at the end of the last visible line instead of on
 * a line of its own, as on a partner's profile. The fade behind it is the card colour, so use it
 * on a `Card`. Once open, "View less" sits below the copy.
 */
export const InlineToggle: Story = {
  args: { lines: 4, ellipsisBeforeToggle: true },
  render: (args) => (
    <Card>
      <CardContent>
        <ExpandableText {...args} />
      </CardContent>
    </Card>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'View more' }))
    await expect(canvas.getByRole('button', { name: 'View less' })).toBeVisible()
  },
}

/** Several blocks of rich content are clipped together, not paragraph by paragraph. */
export const RichContent: Story = {
  args: {
    lines: 5,
    children: (
      <div className="text-copy-14 space-y-2">
        <p>Advisors booking this partner’s 2027 Mediterranean season receive:</p>
        <ul className="list-disc pl-8">
          <li>A shipboard credit for every stateroom booked before the end of March</li>
          <li>A private shore excursion in one port on sailings of ten nights or more</li>
          <li>Bonus commission on suites, paid with the regular monthly statement</li>
        </ul>
        <p>Offers can be combined with group rates. Ask your partner contact for the full terms.</p>
      </div>
    ),
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: 'View more' })).toBeVisible()
  },
}
