import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { ContentCard } from './content-card'
import { PlaceholderLogo } from './placeholder-logo'

const meta = {
  title: 'Content/PlaceholderLogo',
  component: PlaceholderLogo,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A stand-in logo for preview data: a monogram of up to two initials in a ring, with the name set as a wordmark under it. The same name always gets the same brand ink, so a list does not change colour between renders.

**Use it for** a card whose record has no uploaded logo yet, as on the partners directory and the learning sessions list. It fills its container, so place it inside the logo frame.

**Don't use it for** a real brand's mark: once the data has an uploaded logo, show that image. For a person use \`Avatar\` with \`AvatarFallback\`.

**Accessibility** Decorative: the whole component is \`aria-hidden\`, so screen readers skip it. The card it sits in must name the organisation in text.
`,
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="bg-brand-surface flex aspect-video w-72 items-center justify-center p-6">
        <Story />
      </div>
    ),
  ],
  args: { name: 'Seabright Harbour Hotel' },
} satisfies Meta<typeof PlaceholderLogo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Each name keeps its own brand tone. */
export const Tones: Story = {
  decorators: [
    () => (
      <div className="grid grid-cols-2 gap-4">
        {['Riverbend Cruises', 'Opaline Cruises', 'Kingsgate Hotel London', 'Crossline Rail'].map(
          (name) => (
            <div key={name} className="bg-brand-surface flex aspect-video w-60 p-6">
              <PlaceholderLogo name={name} />
            </div>
          ),
        )}
      </div>
    ),
  ],
}

/** As the media of a directory card. */
export const InContentCard: Story = {
  decorators: [
    () => (
      <div className="w-80">
        <ContentCard
          href="#"
          title="Riverbend Cruises"
          description="River journeys, slowly told."
          mediaFit="contain"
          media={<PlaceholderLogo name="Riverbend Cruises" />}
        />
      </div>
    ),
  ],
}
