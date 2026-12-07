import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { TokenReferencePage } from '@/components/foundations/token-page'
import {
  ColorTokenTable,
  colorGroupsFor,
  type ColorProperty,
} from '@/components/foundations/token-tables'

import { expectTokensDescribed } from './token-checks'

/*
 * Tokens/Colour — every colour role, by the CSS property it is applied to. The reference to copy
 * a class from; Foundations › Colour › Applying colour explains when to use which.
 */

const PAGES: Record<ColorProperty, { title: string; description: string }> = {
  background: {
    title: 'Background colour',
    description:
      'Roles that paint an area: the page, a card, a control, a status. Each sample shows the role in light, then in dark, with the ink the theme pairs it with.',
  },
  text: {
    title: 'Text and icon colour',
    description:
      'Roles for text and icons. Each sample shows the ink on the surface it is meant for, in light, then in dark.',
  },
  border: {
    title: 'Border and focus colour',
    description:
      'Roles for a boundary, a divider or the focus ring. Each sample shows the line on a raised surface, in light, then in dark.',
  },
}

function ColorReference({ property }: { property: ColorProperty }) {
  const page = PAGES[property]
  return (
    <TokenReferencePage
      title={page.title}
      description={page.description}
      sections={colorGroupsFor(property).map((group) => ({
        title: group.title,
        description: group.description,
        table: <ColorTokenTable caption={group.title} names={group.names} />,
      }))}
    />
  )
}

const meta = {
  title: 'Tokens/Colour',
  component: ColorReference,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ColorReference>

export default meta
type Story = StoryObj<typeof meta>

const declared = (property: ColorProperty) =>
  colorGroupsFor(property).flatMap((group) => group.names)

export const Background: Story = {
  args: { property: 'background' },
  play: async ({ canvasElement }) => expectTokensDescribed(canvasElement, declared('background')),
}

export const Text: Story = {
  args: { property: 'text' },
  play: async ({ canvasElement }) => expectTokensDescribed(canvasElement, declared('text')),
}

export const Border: Story = {
  args: { property: 'border' },
  play: async ({ canvasElement }) => expectTokensDescribed(canvasElement, declared('border')),
}
