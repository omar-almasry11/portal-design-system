import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { MediaGallery, type GalleryImage } from './media-gallery'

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

const photos = (count: number): GalleryImage[] =>
  Array.from({ length: count }).map((_, i) => ({
    src: localPhoto(i),
    alt: `Gallery image ${i + 1}`,
  }))

const images: GalleryImage[] = Array.from({ length: 6 }).map((_, i) => ({
  src: localPhoto(i),
  alt: `Gallery image ${i + 1}`,
}))

const meta = {
  title: 'Content/MediaGallery',
  component: MediaGallery,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
A record's photos as buttons that open a full-screen gallery with zoom and, for more than one photo, a thumbnail strip and a counter.

**Use it for** a partner's photos. \`grid\` shows every photo as a thumbnail, \`columns\` across (two on phones), and stretches a last row that is not full. \`mosaic\` shows at most five, one large and four small, with "Show all N photos" when there are more.

**Don't use it for** photos mixed with videos (use \`MediaShowcase\`) or a single linked image (use \`ImageBanner\`).

**Accessibility** Each thumbnail is a \`button\` with a focus ring, named by the photo's \`alt\`; a missing or blank \`alt\` falls back to a numbered label, so write an \`alt\` for every photo. The gallery's own controls have translated labels.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { images, columns: 3 },
} satisfies Meta<typeof MediaGallery>

export default meta
type Story = StoryObj<typeof meta>

/** Click any thumbnail to open the lightbox. */
export const Default: Story = {}
export const FourColumns: Story = { args: { columns: 4 } }
/** Seven photos in three columns: the last row's lone photo stretches across, at the same height. */
export const UnevenLastRow: Story = { args: { images: photos(7) } }
/** Six photos in four columns: the last two share the row. */
export const UnevenLastRowFourColumns: Story = { args: { images: photos(6), columns: 4 } }

/**
 * The profile Media card's layout: at most five photos, one large and four small, and
 * "Show all N photos" opening the gallery with its thumbnail strip, counter and zoom.
 */
export const Mosaic: Story = { args: { layout: 'mosaic', images: photos(24) } }
export const MosaicFivePhotos: Story = { args: { layout: 'mosaic', images: photos(5) } }
export const MosaicThreePhotos: Story = { args: { layout: 'mosaic', images: photos(3) } }
export const MosaicOnePhoto: Story = { args: { layout: 'mosaic', images: photos(1) } }
