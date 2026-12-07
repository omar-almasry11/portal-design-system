import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { exampleSessions } from '@/lib/learning/fixtures'
import { UpcomingSessions } from './upcoming-sessions'

const october = exampleSessions.filter((session) => session.startsAt.startsWith('2026-10'))

const meta = {
  title: 'Table & List/UpcomingSessions',
  component: UpcomingSessions,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A month of upcoming learning sessions grouped by day, in a card. The arrows are links to the previous and next month, so the month lives in the URL, can be deep-linked and is rendered on the server.

**Use it for** the learning page. Pass the month as \`YYYY-MM\`, that month's sessions already selected and ordered on the server, and \`monthHref\` to build the link to another month. A third control links to the full calendar (\`/calendar\` by default).

**Don't use it for** a full month grid: use \`EventCalendar\`.

**Accessibility** The month is an \`h2\` and each day an \`h3\`, with the days in an ordered list. The three icon controls are links with translated \`aria-label\`s. Session titles are plain text, not links.
`,
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    month: '2026-10',
    sessions: october,
    monthHref: (month: string) => `?month=${month}`,
  },
} satisfies Meta<typeof UpcomingSessions>

export default meta
type Story = StoryObj<typeof meta>

/** A month of sessions grouped by day; the arrows link to the previous and next month. */
export const Default: Story = {}

/** A month without sessions. */
export const Empty: Story = {
  args: { month: '2027-01', sessions: [] },
}

export const French: Story = {
  globals: { locale: 'fr' },
}
