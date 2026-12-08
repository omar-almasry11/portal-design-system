import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Button } from './button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './card'

const meta = {
  title: 'Container/Card',
  component: Card,
  subcomponents: { CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter },
  parameters: {
    docs: {
      description: {
        component: `The base surface: a raised, bordered, rounded box with the card padding. Its parts are
\`CardHeader\`, \`CardTitle\`, \`CardDescription\`, \`CardAction\`, \`CardContent\` and \`CardFooter\`.

**Use it for** a group of related content that needs its own surface, and as the base of other
card components. \`interactive\` adds the hover and focus lift for a clickable card.

**Don't use it for** a titled section of a page or form (use \`SectionCard\`), or an image, title
and description teaser (use \`ContentCard\`).

**Accessibility** The card is a plain \`div\` with no role. \`CardTitle\` is a real heading, \`h3\` by
default; pass \`as="h2"\` when the card is a top-level section so the page outline stays in order.
\`interactive\` only changes the look: put a link or button inside, because the card itself is not
focusable.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    interactive: { control: 'boolean' },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

/** Empty card shell — the base DS Card (white, bordered, rounded). */
export const Empty: Story = {
  render: (args) => <Card {...args} className="h-48 w-80" />,
}

export const WithContent: Story = {
  render: (args) => (
    <Card {...args} className="w-80">
      <CardHeader>
        <CardTitle>Partner of the Month</CardTitle>
        <CardDescription>Explore our stellar list of POMs for 2026.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Turn your bookings into rewards with exclusive Ensemble partner offers.
        </p>
      </CardContent>
      <CardFooter>
        <Button size="sm">Learn more</Button>
      </CardFooter>
    </Card>
  ),
}

/** Interactive card lifts on hover (DS Card `type=onHover`). */
export const Interactive: Story = {
  args: { interactive: true },
  render: (args) => (
    <Card {...args} className="w-80 cursor-pointer">
      <CardHeader>
        <CardTitle>Hover me</CardTitle>
        <CardDescription>Elevates on hover for clickable cards.</CardDescription>
      </CardHeader>
    </Card>
  ),
}

/**
 * `CardTitle` sizes: `default` (heading-32) titles a page section, `sm` (heading-24) a compact
 * card in a grid or rail. It renders an `h3`; pass `as="h2"` for a top-level page section.
 */
export const TitleSizes: Story = {
  render: (args) => (
    <div className="flex w-80 flex-col gap-4">
      <Card {...args}>
        <CardHeader>
          <CardTitle>Contact</CardTitle>
          <CardDescription>size=&quot;default&quot;</CardDescription>
        </CardHeader>
      </Card>
      <Card {...args}>
        <CardHeader>
          <CardTitle size="sm">Profile completeness</CardTitle>
          <CardDescription>size=&quot;sm&quot;</CardDescription>
        </CardHeader>
      </Card>
    </div>
  ),
}
