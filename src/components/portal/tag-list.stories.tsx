import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { TagList } from './tag-list'

/** A wrapping row of outline tags for a list of values, the same on every profile page. */
const meta = {
  title: 'Content/TagList',
  component: TagList,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A wrapping row of outline \`Tag\`s for a list of values. With \`label\`, a small heading names the group, for several groups in one section.

**Use it for** a partner's amenities, an advisor's specialities, an agency's excluded partners. Set \`flags\` only for a list drawn from a country list, such as destinations: it draws each value's \`CountryFlag\`.

**Don't use it for** free text with \`flags\` on, because matching a country name inside amenities or keywords would put wrong flags on a profile. For active filters that can be removed use \`FilterPills\`.

**Accessibility** The values are a \`ul\` of list items, so a screen reader announces how many there are. The \`label\` is an \`h3\`. Flags are decorative (empty \`alt\`); the country name beside each one is what is read.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { values: ['Spa', 'Fitness centre', 'Pool', 'Kids club', 'Beach access'] },
} satisfies Meta<typeof TagList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(5)
  },
}

/** Several groups in one section each get a small heading. */
export const WithLabel: Story = {
  args: { label: 'Languages', values: ['English', 'French', 'Spanish'] },
}

/** Destinations come from a country list, so they can show flags. */
export const WithFlags: Story = {
  args: { label: 'Destinations', values: ['Canada', 'Italy', 'Japan'], flags: true },
}
