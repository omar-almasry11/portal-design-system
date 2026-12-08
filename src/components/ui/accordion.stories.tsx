import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './accordion'

const meta = {
  title: 'Container/Accordion',
  component: Accordion,
  subcomponents: { AccordionItem, AccordionTrigger, AccordionContent },
  parameters: {
    docs: {
      description: {
        component: `A stack of titled panels that open and close, built on the Radix Accordion. \`type="single"\` keeps
one panel open (add \`collapsible\` to let it close again); \`type="multiple"\` lets several stay
open. Each \`AccordionItem\` holds an \`AccordionTrigger\` and an \`AccordionContent\`.

**Use it for** long content a reader scans by title: the sections of an offer, a partner's
details, the company rows on the admin companies list.

**Don't use it for** one show-and-hide area with its own trigger (use \`Collapsible\`), or for
switching between views of the same record (use \`Tabs\` or \`RouteTabs\`).

**Accessibility** Each trigger is a \`<button>\` inside a heading, with \`aria-expanded\` and a link
to its panel. Enter or Space opens and closes a panel; the up and down arrows, Home and End move
between triggers.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {
  args: { type: 'single', collapsible: true, defaultValue: 'item-1' },
  render: (args) => (
    <Accordion {...args} className="w-full max-w-xl">
      <AccordionItem value="item-1">
        <AccordionTrigger>Member benefits</AccordionTrigger>
        <AccordionContent className="text-muted-foreground">
          Ensemble members get exclusive access to preferred rates, marketing programs, and
          partnerships across the network.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Marketing programs</AccordionTrigger>
        <AccordionContent className="text-muted-foreground">
          Content for the second panel.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Partner programs</AccordionTrigger>
        <AccordionContent className="text-muted-foreground">
          Content for the third panel.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
}

export const Multiple: Story = {
  args: { type: 'multiple', defaultValue: ['item-1', 'item-2'] },
  render: (args) => (
    <Accordion {...args} className="w-full max-w-xl">
      <AccordionItem value="item-1">
        <AccordionTrigger>Member benefits</AccordionTrigger>
        <AccordionContent className="text-muted-foreground">First panel, open.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Marketing programs</AccordionTrigger>
        <AccordionContent className="text-muted-foreground">Second panel, open.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
}
