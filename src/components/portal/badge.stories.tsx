import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Badge, badgeShape, badgeVariantList } from './badge'

const meta = {
  title: 'Content/Badge',
  component: Badge,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A branded SVG lockup that marks a partner's designation. Two variants are registered: \`strategic-partner\`, a pill for a card's corner, and \`partner-of-the-month\`, a square stamp laid over an image, which takes an \`eyebrow\` category line such as "Cruise". It sizes to its container's width, so constrain it with a width class.

**Use it for** the designation on \`PartnerCard\` and on a partner's profile (the \`stamp\` of \`ProfileHero\`). The base artwork inherits \`currentColor\`; the fixed brand accents stay unchanged.

**Don't use it for** a text label, a status or a category: use \`Tag\`, the text chip.

**Accessibility** The SVG has \`role="img"\` and an accessible name: the variant's label, with the eyebrow in front when there is one ("Cruise Partner of the Month"). Pass \`title\` to override it.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { variant: 'strategic-partner', className: 'w-64' },
  argTypes: {
    variant: { control: 'select', options: badgeVariantList },
    eyebrow: { control: 'text' },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

/** Default — the Strategic Partner lockup, sized to its container. */
export const StrategicPartner: Story = {}

/** The Partner of the Month stamp without a category line. */
export const PartnerOfTheMonth: Story = {
  args: { variant: 'partner-of-the-month', className: 'w-48' },
}

/** The stamp's optional category line — one badge for every programme's partner of the month. */
export const PartnerOfTheMonthCategories: Story = {
  render: () => (
    <div className="grid w-96 grid-cols-2 gap-4">
      {['Cruise', 'Hotel', 'Air', 'DMC'].map((eyebrow) => (
        <Badge key={eyebrow} variant="partner-of-the-month" eyebrow={eyebrow} />
      ))}
    </div>
  ),
}

/** Every registered designation badge, at the size a partner card uses it. */
export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-6">
      {badgeVariantList.map((variant) => (
        <div key={variant} className="flex items-center gap-4">
          <Badge
            variant={variant}
            eyebrow="Cruise"
            className={badgeShape(variant) === 'pill' ? 'w-28' : 'w-24'}
          />
          <code className="text-copy-14 text-muted-foreground">
            {variant} ({badgeShape(variant)})
          </code>
        </div>
      ))}
    </div>
  ),
}

/** On a brand surface — base strokes use the paired foreground; fixed brand accents stay. */
export const OnMaroon: Story = {
  decorators: [
    (Story) => (
      <div className="bg-brand w-72 rounded-xl p-6">
        <Story />
      </div>
    ),
  ],
  args: { className: 'text-brand-foreground w-full' },
}

/** A stamp laid over a photo keeps its own cream surface, so it reads on any image. */
export const StampOnPhoto: Story = {
  args: { variant: 'partner-of-the-month', eyebrow: 'Cruise', className: 'w-28' },
  decorators: [
    (Story) => (
      <div className="bg-inverse flex h-56 w-80 items-end justify-end rounded-xl p-4">
        <Story />
      </div>
    ),
  ],
}
