import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { MediaShowcase } from './media-showcase'

// Local stock photos, so the stories load nothing from another host.
const localPhotos = [
  '/placeholders/learning/safari.jpg',
  '/placeholders/learning/poolside.jpg',
  '/placeholders/learning/resort-pool.jpg',
  '/placeholders/learning/palm-sunset.jpg',
  '/placeholders/learning/cruise-at-sunset.jpg',
  '/placeholders/learning/family-beach.jpg',
  '/placeholders/learning/open-sea.jpg',
  '/placeholders/newsfeed/cruise-ambassador.jpg',
  '/placeholders/newsfeed/granting-wishes.jpg',
  '/placeholders/partners/partner-of-the-month.jpg',
]
const localPhoto = (index: number) => localPhotos[index % localPhotos.length]!

const meta = {
  title: 'Content/MediaShowcase',
  component: MediaShowcase,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A partner's photos and videos in one block. Photos show as a mosaic of at most five that opens the full gallery (\`MediaGallery\` with \`layout="mosaic"\`); then the videos, the first two shown and the rest behind "Show N more videos".

**Use it for** the Media card on a partner's profile. Pass each video's \`url\` exactly as stored: the component rebuilds the embed address itself, shows a new-tab link for a URL it will not frame (a channel page), and drops a value that is not a usable URL.

**Don't use it for** photos alone in a plain grid (use \`MediaGallery\`) or a single player (use \`VideoFrame\`).

**Accessibility** Each player is an \`iframe\` titled with the video's \`title\`. "Show N more videos" is a native \`details\` element.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    videos: [
      {
        id: 'video-1',
        title: 'Partner overview',
        url: 'https://www.youtube.com/embed/dwY7w0k3j2Y',
      },
    ],
    images: Array.from({ length: 3 }).map((_, index) => ({
      src: localPhoto(index),
      alt: `Partner destination ${index + 1}`,
    })),
  },
} satisfies Meta<typeof MediaShowcase>

export default meta
type Story = StoryObj<typeof meta>

export const MixedMedia: Story = {}
export const ImagesOnly: Story = { args: { videos: [] } }
/** A partner with plenty of media: the mosaic of five, "Show all 32 photos", two videos and "Show 3 more videos". */
export const LotsOfMedia: Story = {
  args: {
    images: Array.from({ length: 32 }).map((_, index) => ({
      src: localPhoto(index),
      alt: `Partner destination ${index + 1}`,
    })),
    videos: ['dwY7w0k3j2Y', 'ScMzIvxBSi4', 'jNQXAC9IVRw', 'M7lc1UVf-VE', 'aqz-KE-bpKQ'].map(
      (id, index) => ({
        id: `video-${index}`,
        title: `Partner video ${index + 1}`,
        url: `https://www.youtube.com/watch?v=${id}`,
      }),
    ),
  },
}

export const VideosOnly: Story = { args: { images: [] } }

/**
 * A URL we will not frame still reaches the member — as an ordinary outbound link.
 *
 * Both of these are real values from the migrated partner data: one partner stored
 * their YouTube *channel* rather than a video, another a link to their own media library.
 * Framing either would mount a third-party page inside an authenticated portal.
 */
export const UnframeableUrlsDegradeToLinks: Story = {
  args: {
    images: [],
    videos: [
      {
        id: 'channel',
        title: 'Sofitel London St James on YouTube',
        url: 'https://www.youtube.com/@sofitelstjameslondon5902',
      },
      {
        id: 'library',
        title: 'Royal Mansour media library',
        url: 'https://royal-mansour.keepeek.com/b1yCZA5uX',
      },
    ],
  },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelectorAll('iframe')).toHaveLength(0)
    expect(canvasElement.querySelectorAll('a[target="_blank"]')).toHaveLength(2)
  },
}

/** A `javascript:` entry is dropped entirely rather than rendered as anything. */
export const HostileUrlRendersNothing: Story = {
  args: {
    images: [],
    videos: [{ id: 'bad', title: 'Hostile', url: 'javascript:alert(document.cookie)' }],
  },
  play: ({ canvasElement }) => {
    expect(canvasElement.querySelectorAll('iframe')).toHaveLength(0)
    expect(canvasElement.querySelectorAll('a')).toHaveLength(0)
  },
}

/** The embed src is rebuilt by us, never passed through from what the partner typed. */
export const EmbedSrcIsRebuilt: Story = {
  args: {
    images: [],
    videos: [
      { id: 'yt', title: 'Partner overview', url: 'https://www.youtube.com/watch?v=dwY7w0k3j2Y' },
    ],
  },
  play: ({ canvasElement }) => {
    const frame = canvasElement.querySelector('iframe')
    expect(frame).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/dwY7w0k3j2Y')
    expect(frame?.getAttribute('sandbox')).toContain('allow-scripts')
    expect(frame?.getAttribute('allow')).toContain('clipboard-write')
  },
}
