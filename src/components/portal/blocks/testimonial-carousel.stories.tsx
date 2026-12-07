import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { TestimonialCarousel, dummyTestimonials } from './testimonial-carousel'

const meta = {
  title: 'Features/Blocks/TestimonialCarousel',
  component: TestimonialCarousel,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `A card that shows member testimonials one at a time: a logo or photo beside the quote, with its author and organisation. With more than one testimonial it loops and shows edge arrows and pagination dots; \`autoplay\` moves on every six seconds.

**Use it for** the testimonial slider block, which \`HomePageBlocks\` renders on the home page and on content pages.

**Don't use it for** a row of cards to browse; use \`CardCarousel\`.

**Accessibility** The carousel is a region named "Member testimonials" and each slide is a group. The previous, next and dot buttons are named, and the current dot carries \`aria-current\`. Autoplay pauses on hover and stops after an interaction. Each quote is a \`blockquote\` with its attribution in a \`footer\`. A single testimonial shows no controls.`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    testimonials: dummyTestimonials,
  },
} satisfies Meta<typeof TestimonialCarousel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Autoplay: Story = {
  args: { autoplay: true },
}

export const SingleTestimonial: Story = {
  args: { testimonials: dummyTestimonials.slice(0, 1) },
}
