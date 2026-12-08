import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'

import { VideoUrlList } from './video-url-list'

const meta = {
  title: 'Form Controls/VideoUrlList',
  component: VideoUrlList,
  parameters: {
    docs: {
      description: {
        component: `The edit control for a partner's YouTube and Vimeo videos; \`FieldRenderer\` draws it for a \`videoUrls\` field. One paste box reads a link however it was shared and refuses anything else with a reason. Each video is a card that can be previewed, moved and removed; the profile shows them in this order.

**Use it for** an ordered list of YouTube or Vimeo links.

**Don't use it for** a single link (use \`Input\`), keywords (use \`TagInput\`) or an image (use \`ImageField\`).

**Accessibility** The paste box is named by the form's label through \`id\`, or by its own \`aria-label\`. A refused link is shown with \`role="alert"\` and sets \`aria-invalid\`. After a move or a removal, focus stays on the matching button, and a polite live region says what happened.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  args: { value: [], onChange: () => {} },
} satisfies Meta<typeof VideoUrlList>

export default meta
type Story = StoryObj<typeof meta>

/** A partner's gallery videos: a card per video, in the order members see them. */
export const WithVideos: Story = {
  render: function WithVideosStory() {
    const [urls, setUrls] = useState<string[]>([
      'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      'https://vimeo.com/76979871',
      'https://vimeo.com/80365402/a1b2c3d4e5',
    ])
    return <VideoUrlList value={urls} onChange={setUrls} />
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('youtube.com/watch?v=aqz-KE-bpKQ')).toBeVisible()
    expect(canvas.getByText('vimeo.com/76979871')).toBeVisible()
    expect(canvas.getByText('Unlisted')).toBeVisible()
    expect(canvas.getByRole('button', { name: 'Move video 1 up' })).toBeDisabled()
    expect(canvas.getByRole('button', { name: 'Move video 3 down' })).toBeDisabled()
  },
}

/** No videos yet: the paste box and a line saying what to do. */
export const Empty: Story = {
  render: function EmptyStory() {
    const [urls, setUrls] = useState<string[]>([])
    return <VideoUrlList value={urls} onChange={setUrls} />
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText(/No videos yet/)).toBeVisible()
    expect(canvas.getByRole('button', { name: 'Add' })).toBeDisabled()
  },
}

/**
 * A link written any common way is read and stored in one form: here a share link without
 * `https://`. Then the same video again is refused.
 */
export const AddALink: Story = {
  render: function AddALinkStory() {
    const [urls, setUrls] = useState<string[]>([])
    return <VideoUrlList value={urls} onChange={setUrls} />
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const box = canvas.getByRole('textbox', { name: /paste a youtube or vimeo link/i })

    await userEvent.type(box, 'youtu.be/aqz-KE-bpKQ{Enter}')
    expect(canvas.getByText('youtube.com/watch?v=aqz-KE-bpKQ')).toBeVisible()
    expect(box).toHaveValue('')

    await userEvent.type(box, 'https://www.youtube.com/embed/aqz-KE-bpKQ{Enter}')
    expect(canvas.getByRole('alert')).toHaveTextContent('This video is already in the list.')
  },
}

/** A channel page is refused with what to do instead; nothing is added. */
export const RefusesAChannel: Story = {
  render: function RefusesAChannelStory() {
    const [urls, setUrls] = useState<string[]>([])
    return <VideoUrlList value={urls} onChange={setUrls} />
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const box = canvas.getByRole('textbox', { name: /paste a youtube or vimeo link/i })

    await userEvent.type(box, 'https://www.youtube.com/@sofitelstjameslondon5902{Enter}')
    expect(canvas.getByRole('alert')).toHaveTextContent(/not a single video/)
    expect(box).toHaveAttribute('aria-invalid', 'true')
    expect(canvas.queryByRole('list')).toBeNull()
  },
}

/**
 * A migrated link that is not a video (two partners have one): kept, with a warning, until the
 * partner removes it. `mp-core` keeps an unchanged link as stored.
 */
export const StoredLinkThatIsNotAVideo: Story = {
  args: {
    value: ['https://royal-mansour.keepeek.com/b1yCZA5uX', 'https://vimeo.com/76979871'],
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('Not a YouTube or Vimeo video')).toBeVisible()
  },
}

/** Preview plays the video in a dialog, from the player address rebuilt from its id. */
export const Preview: Story = {
  args: { value: ['https://vimeo.com/76979871'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Preview video 1' }))
    const dialog = within(canvasElement.ownerDocument.body).getByRole('dialog', {
      name: 'Video 1',
    })
    expect(within(dialog).getByTitle('Video 1')).toHaveAttribute(
      'src',
      'https://player.vimeo.com/video/76979871',
    )
  },
}

/** The French catalogue. */
export const French: Story = {
  args: { value: ['https://www.youtube.com/watch?v=aqz-KE-bpKQ'] },
  globals: { locale: 'fr' },
}

/** Disabled mirrors the rest of the form's controls — visible, inert, not hidden. */
export const Disabled: Story = {
  args: { value: ['https://vimeo.com/76979871'], disabled: true },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('textbox')).toBeDisabled()
    expect(canvas.getByRole('button', { name: 'Remove video 1' })).toBeDisabled()
  },
}
