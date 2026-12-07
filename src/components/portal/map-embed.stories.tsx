import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { MapEmbed } from './map-embed'

const meta = {
  title: 'Content/MapEmbed',
  component: MapEmbed,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A Google Maps embed for an address or search query, in a rounded, bordered frame at a set aspect ratio (16:9 by default). It uses the public \`output=embed\` endpoint, so it needs no API key.

**Use it for** a partner's location on its profile, an office or an event venue. \`zoom\` sets the map's zoom level (13 by default) and \`ratio\` the frame's shape.

**Don't use it for** the address itself: write that as text, for example in a \`DescriptionList\`.

**Accessibility** The map is an \`iframe\` whose \`title\` defaults to "Map"; pass a \`title\` that names the place, so several maps on one page can be told apart. The frame loads lazily. Keep the address in text near the map, because what the frame shows comes from Google.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { query: '387 Madison Avenue, New York, NY 10096' },
} satisfies Meta<typeof MapEmbed>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
