import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Award, BadgePercent, BookOpen, CircleAlert, Target, TrendingUp } from 'lucide-react'

import { StatRow, StatTile } from './stat-tile'

const meta = {
  title: 'Content/StatTile',
  component: StatTile,
  subcomponents: { StatRow },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A single metric in a card: a label, a value and an optional icon and hint. \`StatRow\` lays tiles out in a responsive grid.

**Use it for** a dashboard's summary row, as on Revenue Management. With \`tone\`, the tile leads with its icon in a coloured square beside the label. \`action\` adds a link at the foot of the tile, such as "View" to the section the figure comes from.

**Don't use it for** a record's label and value pairs (use \`DescriptionList\`) or rows of figures (use \`DataTable\`).

**Accessibility** Label, value and hint are plain text, read in that order. With \`tone\` the icon is \`aria-hidden\`. The \`action\` is an ordinary link named by its label, so make the label say where it goes.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { label: 'Reward Points', value: '2,450', hint: '+300 this month' },
} satisfies Meta<typeof StatTile>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {}

export const Row: StoryObj = {
  render: () => (
    <StatRow>
      <StatTile
        label="Reward Points"
        value="2,450"
        icon={<Award className="size-4" />}
        hint="+300 this month"
      />
      <StatTile label="Courses done" value="12" icon={<BookOpen className="size-4" />} />
      <StatTile label="Bookings" value="87" icon={<TrendingUp className="size-4" />} hint="YTD" />
      <StatTile label="Rank" value="#4" />
    </StatRow>
  ),
}

/**
 * With a `tone`: the icon leads in a coloured square beside the label, and `action` adds a link
 * at the foot of the tile. Tiles in a row share a height, so their links line up (Revenue
 * Management's summary).
 */
export const WithToneAndAction: StoryObj = {
  render: () => (
    <StatRow>
      <StatTile
        tone="action"
        icon={<TrendingUp />}
        label="Overall Progress"
        value="24.86%"
        hint="of progress towards all targets"
      />
      <StatTile
        tone="brand"
        icon={<Target />}
        label="Target Status"
        value="3"
        hint="Partners that are at risk"
        action={{ label: 'View', href: '#opportunities' }}
      />
      <StatTile
        tone="info"
        icon={<BadgePercent />}
        label="Active Offers"
        value="14"
        hint="Limited-time offers"
        action={{ label: 'View', href: '#opportunities' }}
      />
      <StatTile
        tone="neutral"
        icon={<CircleAlert />}
        label="Top Opportunities"
        value={<span className="text-label-16">Meridian River Journeys</span>}
        action={{ label: 'View', href: '#opportunities' }}
      />
    </StatRow>
  ),
}
