import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { RichText } from './rich-text'

const meta = {
  title: 'Content/RichText',
  component: RichText,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
Renders an HTML fragment that \`mp-core\` stores as rich text: a partner's \`about\`, \`selling_points\` and similar fields, a Latest Update's \`body\`, a portal user's \`about\`. The server cleans each field on every write against a fixed allowlist of tags, and this component cleans it again against the same list before rendering.

**Use it for** those server-sanitised fields only. It renders nothing when the field has no text, including the legacy \`<ul><li></li></ul>\` empty list, so the caller can drop the whole section.

**Don't use it for** any other HTML: a field not sanitised on the server is a stored XSS, so add it to the server's list first.

**Accessibility** The output keeps the author's paragraphs, lists, headings and links as real elements. The allowlist's headings start at \`h2\`.
`,
      },
    },
  },
} satisfies Meta<typeof RichText>

export default meta
type Story = StoryObj<typeof meta>

/** The allowlisted markup `mp-core`'s `nh3.clean()` lets through. */
export const Default: Story = {
  args: {
    html: '<p>Award-winning <strong>luxury travel</strong> with over 50 offices world-wide.</p><ul><li>Regional network</li><li>24/7 support</li></ul>',
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('luxury travel')).toBeVisible()
    expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  },
}

/**
 * The legacy empty-list sentinel. The old editor left `<ul><li></li></ul>` behind when a
 * member cleared a list field, and 11 imported records still carry it — rendering it would
 * produce a section heading with an empty bullet under it.
 */
export const LegacyEmptyListSentinel: Story = {
  args: { html: '<ul><li></li></ul>' },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelector('.prose')).toBeNull()
  },
}

/** A blank `TextField` renders nothing, so the caller can drop its whole section. */
export const Blank: Story = {
  args: { html: '' },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelector('.prose')).toBeNull()
  },
}

/** A never-set nullable field. */
export const Null: Story = {
  args: { html: null },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelector('.prose')).toBeNull()
  },
}
