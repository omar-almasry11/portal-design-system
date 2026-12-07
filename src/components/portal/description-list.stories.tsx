import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { DescriptionList } from './description-list'

const meta = {
  title: 'Table & List/DescriptionList',
  component: DescriptionList,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A label and value list for a record's details, in a grid of two columns by default, as on the edit forms. The columns follow the width the list has, not the screen's (a container query), so a card shows one column where it is narrow and two where it is wide.

**Use it for** profile, contract and contact data on detail pages: a partner's profile, an agency, an offer. \`fullWidth\` spans every column for a long value.

**Don't use it for** many records with the same fields (use \`DataTable\`) or a headline figure (use \`StatTile\`). For a link in a value use \`ContactLink\`.

**Accessibility** It renders a \`dl\` with a \`dt\` and a \`dd\` per item, so each value is tied to its label. Icons are \`aria-hidden\`.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    items: [
      { label: 'Phone', value: '555-010-0001' },
      { label: 'Email', value: 'partners@example.com' },
      { label: 'City', value: 'Toronto, ON' },
      { label: 'Country', value: 'Canada' },
    ],
  },
} satisfies Meta<typeof DescriptionList>

export default meta
type Story = StoryObj<typeof meta>

export const TwoColumns: Story = {}
export const OneColumn: Story = { args: { columns: 1 } }
export const ThreeColumns: Story = { args: { columns: 3 } }
