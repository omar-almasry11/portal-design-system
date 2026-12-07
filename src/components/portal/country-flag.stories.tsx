import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { Tag } from '@/components/ui/tag'
import { CountryFlag } from './country-flag'

const meta = {
  title: 'Content/CountryFlag',
  component: CountryFlag,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The flag for a country, by its ISO code (\`code\`, as addresses store it) or its display name (\`name\`, as partner lists such as destinations store it; exact match). \`code\` wins when both are given. Flags are static SVG files in \`public/flags/\`, not emoji, because Windows has no flag glyphs.

**Use it for** a flag beside a country's name: in \`TagList\` with \`flags\`, in \`AddressFields\`, in a country filter of \`SearchFilterBar\`.

**Don't use it for** a value that is not a country ("East Africa", "Holy Land"): it renders nothing, which is intended. For a payment method use \`PaymentMethodIcon\`.

**Accessibility** Decorative, so the image has an empty \`alt\`: every use sits next to the country's own name, and a screen reader announcing "Kenya flag Kenya" is worse than "Kenya".
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { name: 'Kenya' },
} satisfies Meta<typeof CountryFlag>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {}

/** How it is actually used: leading a destination chip. */
export const InChips: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {['Kenya', 'Tanzania', 'Uganda', 'Rwanda', 'East Africa'].map((name) => (
        <Tag key={name} variant="outline">
          <CountryFlag name={name} />
          {name}
        </Tag>
      ))}
    </div>
  ),
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Four countries carry a flag; the regional value renders as a plain chip.
    expect(canvasElement.querySelectorAll('img')).toHaveLength(4)
    expect(canvas.getByText('East Africa')).toBeVisible()
  },
}

/**
 * A non-country renders nothing rather than a placeholder. Regions such as `East Africa`,
 * `Southern Africa` and `Holy Land` can appear in destination lists.
 */
export const NotACountry: Story = {
  args: { name: 'Southern Africa' },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelector('img')).toBeNull()
  },
}

/** Migrated free-text data is inconsistently cased, so matching ignores case. */
export const LowercaseName: Story = {
  args: { name: 'kenya' },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelector('img')).not.toBeNull()
  },
}

/** The flag is decorative — the chip's own text already names the country. */
export const IsDecorative: Story = {
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelector('img')).toHaveAttribute('alt', '')
  },
}
