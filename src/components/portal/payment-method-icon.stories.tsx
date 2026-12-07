import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { PAYMENT_METHOD_ORDER, PAYMENT_METHOD_META } from '@/lib/payments/payment-methods'
import { Tag } from '@/components/ui/tag'
import { PaymentMethodIcon } from './payment-method-icon'

const meta = {
  title: 'Content/PaymentMethodIcon',
  component: PaymentMethodIcon,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The mark for one \`payment_methods\` value: a neutral tile with the card network's short name in the portal's own type, or a line icon for a method with no mark to abbreviate, such as a wire transfer or cash. An unknown value renders nothing.

**Use it for** the payment methods on a partner's profile and in \`FieldRenderer\`, beside a chip that carries the method's label.

**Don't use it for** the card networks' own logos. Those are registered trademarks with published rules, and putting real artwork on a member-facing page is a brand and legal decision, not an engineering one. For a country use \`CountryFlag\`.

**Accessibility** Decorative: both forms are \`aria-hidden\`, so the label beside the icon must name the method. Never show it alone.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { method: 'visa' },
} satisfies Meta<typeof PaymentMethodIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {}

/** The whole vocabulary, in the order it renders on a profile. */
export const AllMethods: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {PAYMENT_METHOD_ORDER.map((method) => (
        <Tag key={method} variant="outline">
          <PaymentMethodIcon method={method} />
          {PAYMENT_METHOD_META[method].label}
        </Tag>
      ))}
    </div>
  ),
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('Wire / bank transfer')).toBeVisible()
    expect(canvas.getByText('American Express')).toBeVisible()
  },
}

/**
 * Card networks render a neutral lettered tile, not the network's own logo — the real
 * acceptance marks are a brand and legal decision, not an engineering one.
 */
export const CardNetworkIsNeutral: Story = {
  args: { method: 'amex' },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('AMEX')).toBeVisible()
  },
}

/** A method with no mark to abbreviate gets a glyph instead. */
export const NonCardMethod: Story = {
  args: { method: 'wire_transfer' },
  play: ({ canvasElement }) => {
    // Glyph, not a lettered tile.
    expect(canvasElement.querySelector('svg')).not.toBeNull()
    expect(canvasElement.textContent).toBe('')
  },
}

/** An unknown value renders nothing rather than an invented mark. */
export const UnknownMethod: Story = {
  args: { method: 'bitcoin' },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelector('svg')).toBeNull()
    expect(canvasElement.textContent).toBe('')
  },
}
