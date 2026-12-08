import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Handshake, MousePointerClick, Percent, Phone } from 'lucide-react'

import { FeatureGrid, type Feature } from './feature-grid'
import { EnsembleMonogram } from './logo'

const features: Feature[] = [
  { icon: EnsembleMonogram, title: 'FREE for Ensemble Members' },
  { icon: Percent, title: 'Up to 25% commission' },
  { icon: Handshake, title: 'Access to Preferred Partners' },
  { icon: MousePointerClick, title: 'Easy to learn, easy to use' },
  { icon: Phone, title: '24/7 support when you need it' },
]

const meta = {
  title: 'Layout/FeatureGrid',
  component: FeatureGrid,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `A grid of feature cards, each an outlined icon above a short title, with an optional solid call-to-action card at the end. It is a \`MasonryGrid\` of one, two or three columns by width.

**Use it for** a short list of benefits or selling points, such as what a member gets with ADX, closed by one link to act on.

**Don't use it for** cards that link somewhere or carry media or a description; use \`CardGrid\` with \`ContentCard\` instead. A feature takes an icon and a title only.

**Accessibility** Each title is an \`h3\`, so place the grid under an \`h2\`. Icons are hidden from assistive technology. The call to action is a link styled as a \`Button\`, reached in document order after the features.`,
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    accent: { control: 'inline-radio', options: ['brand', 'action'] },
  },
  args: {
    features,
    cta: {
      title: 'Ready for a game-changing booking experience?',
      ctaLabel: 'Book a demo',
      ctaHref: '#',
    },
  },
} satisfies Meta<typeof FeatureGrid>

export default meta
type Story = StoryObj<typeof meta>

/** Default brand-identity accent. */
export const Brand: Story = {}

/** Primary interaction accent, using the accessible application action role. */
export const Action: Story = {
  args: { accent: 'action' },
}

/** Without the solid CTA card. */
export const FeaturesOnly: Story = {
  args: { cta: undefined },
}
