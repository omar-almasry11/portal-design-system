import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { EventCalendar, type CalendarEvent } from './event-calendar'

const now = new Date()
const day = (d: number) => new Date(now.getFullYear(), now.getMonth(), d).toISOString().slice(0, 10)

const events: CalendarEvent[] = [
  { id: '1', title: 'Cruise Specialist Training', start: day(4), color: 'var(--action)' },
  { id: '2', title: 'Booking Tool Webinar', start: day(9), color: 'var(--info)' },
  { id: '3', title: 'Partner Summit', start: day(12), end: day(15), color: 'var(--primary)' },
  { id: '4', title: 'Marketing kit drop', start: day(20), color: 'var(--inverse)' },
]

const meta = {
  title: 'Content/EventCalendar',
  component: EventCalendar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
One calendar for every date-indexed page (events, training, marketing): a FullCalendar month or week grid with the portal's colour tokens applied. Events and their category \`color\` come from the server; this component only renders them.

**Use it for** the \`/calendar\` page. Pass \`onEventClick\` to handle a click yourself: it receives the event's \`id\`, and the event's \`url\` is then not followed.

**Don't use it for** a short list of dates beside other content: use \`UpcomingSessions\`, which lists a month's sessions by day.

**Accessibility** The toolbar (previous, next, today, month, week) and the grid are FullCalendar's own markup; this component adds no keyboard handling or labels of its own. A category is marked by colour alone, so make each event's \`title\` say what it is.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { events },
} satisfies Meta<typeof EventCalendar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
