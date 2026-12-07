import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { TokenReferencePage } from '@/components/foundations/token-page'
import {
  MOTION_NOTES,
  TokenTable,
  motionRows,
  radiusRows,
  shadowRows,
} from '@/components/foundations/token-tables'
import { themeNames } from '@/components/foundations/token-source'

import { expectTokensDescribed } from './token-checks'

/* Tokens/Shape, shadow and motion — corner radius, elevation and the timing of feedback. */

function ShapeReference() {
  return (
    <TokenReferencePage
      title="Shape, shadow and motion"
      description="How rounded a corner is, how far a layer sits above the page, and how quickly the interface answers."
      sections={[
        {
          title: 'Radius',
          description:
            'Four steps from one base value. The larger the container, the larger its radius.',
          table: <TokenTable caption="Radius" rows={radiusRows()} hide={['cssVar']} />,
        },
        {
          title: 'Shadow',
          description:
            'Elevation says how far a layer is above the page. Colour separates most surfaces; a shadow is for a layer that floats over others.',
          table: <TokenTable caption="Shadow" rows={shadowRows()} />,
        },
        {
          title: 'Motion',
          description:
            'One duration and one curve for hover, press and focus feedback. A transition class picks both up without naming them. Hover a row to see it.',
          table: <TokenTable caption="Motion" rows={motionRows()} />,
        },
      ]}
    />
  )
}

const meta = {
  title: 'Tokens/Shape, shadow and motion',
  component: ShapeReference,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ShapeReference>

export default meta
type Story = StoryObj<typeof meta>

export const Roles: Story = {
  play: async ({ canvasElement }) =>
    expectTokensDescribed(canvasElement, [
      ...themeNames('radius').map((name) => `radius-${name}`),
      ...themeNames('shadow').map((name) => `shadow-${name}`),
      ...Object.keys(MOTION_NOTES),
    ]),
}
