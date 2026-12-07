import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ImageBanner } from './image-banner'

const meta = {
  title: 'Content/ImageBanner',
  component: ImageBanner,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A promotional image that is itself the link, such as a tile above the newsfeed on the home page. An internal path uses the app's \`Link\`; an \`https://\` URL opens in a new tab.

**Use it for** banner artwork whose text is part of the image, on the home and program pages and in the \`contentImageBanner\` block. Set \`unoptimized\` for CMS media.

**Don't use it for** a promotion built from text and a button: use \`Card\` with a \`Button\`.

**Accessibility** The link's name is the image's \`alt\`, so \`alt\` must say what the artwork says, for example "Launch the booking tool now: book easier, faster and more profitably". An external link also carries hidden, translated text saying it opens in a new tab.
`,
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  args: {
    href: 'https://example.com/',
    src: '/placeholders/promo.svg',
    alt: 'Launch the booking tool now: book easier, faster and more profitably',
    width: 960,
    height: 541,
  },
} satisfies Meta<typeof ImageBanner>

export default meta
type Story = StoryObj<typeof meta>

/** A home page tile: an external link, opened in a new tab. */
export const External: Story = {}

/** An internal destination stays in the portal. */
export const Internal: Story = {
  args: { href: '/booking-tool' },
}
