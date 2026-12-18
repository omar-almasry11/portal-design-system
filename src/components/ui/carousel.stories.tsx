import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './carousel'

const offers = [
  {
    partner: 'Velmora Cruises',
    title: 'Mediterranean spring sailings',
    detail: 'Bonus commission on balcony suites booked before the end of March.',
  },
  {
    partner: 'Quillmere Hotels',
    title: 'Third night on the house',
    detail: 'For advisors booking city stays of three nights or more.',
  },
  {
    partner: 'Highmoor Rail Journeys',
    title: 'Alpine routes for groups',
    detail: 'Group rates from eight travellers, with a dedicated partner contact.',
  },
  {
    partner: 'Glimmerfjord Expeditions',
    title: 'Early access to polar departures',
    detail: 'Hold cabins for your clients a week before general release.',
  },
]

function OfferSlide({ offer }: { offer: (typeof offers)[number] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardDescription>{offer.partner}</CardDescription>
        <CardTitle>{offer.title}</CardTitle>
      </CardHeader>
      <CardContent className="text-copy-14">{offer.detail}</CardContent>
    </Card>
  )
}

const meta = {
  title: 'Container/Carousel',
  component: Carousel,
  subcomponents: { CarouselContent, CarouselItem, CarouselPrevious, CarouselNext },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A row of slides shown one view at a time, built on Embla. It is the base of \`CardCarousel\` and \`TestimonialCarousel\` on the home page.

**Use it for** a new kind of sliding content that needs its own layout, such as several partner offers side by side.

**Don't use it for** featured cards or advertisements (use \`CardCarousel\`) or member quotes (use \`TestimonialCarousel\`); both add slide dots, autoplay and reduced motion handling.

**Accessibility** The root is a region described as a carousel, and each \`CarouselItem\` is a group described as a slide. Pass \`aria-label\` to name the region. With focus inside it, the left and right arrow keys change slide. \`CarouselPrevious\` and \`CarouselNext\` are buttons named "Previous slide" and "Next slide", disabled when there is nowhere to go.
`,
      },
    },
  },
  tags: ['autodocs'],
  args: { 'aria-label': 'Partner offers' },
} satisfies Meta<typeof Carousel>

export default meta
type Story = StoryObj<typeof meta>

/** One slide at a time. Previous is disabled on the first slide, Next on the last. */
export const Default: Story = {
  render: (args) => (
    <div className="w-screen max-w-xl px-16">
      <Carousel {...args}>
        <CarouselContent>
          {offers.map((offer) => (
            <CarouselItem key={offer.partner}>
              <OfferSlide offer={offer} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const previous = canvas.getByRole('button', { name: 'Previous slide' })
    const next = canvas.getByRole('button', { name: 'Next slide' })

    await waitFor(() => expect(next).toBeEnabled())
    await expect(previous).toBeDisabled()

    await userEvent.click(next)
    await waitFor(() => expect(previous).toBeEnabled())
  },
}

/** `opts={{ loop: true }}`: the last slide leads back to the first, so neither button disables. */
export const Loop: Story = {
  args: { opts: { loop: true } },
  render: Default.render,
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Previous slide' })).toBeEnabled(),
    )
    await expect(canvas.getByRole('button', { name: 'Next slide' })).toBeEnabled()
  },
}

/** A basis class on `CarouselItem` shows several slides in one view. */
export const SeveralPerView: Story = {
  args: { opts: { align: 'start' } },
  render: (args) => (
    <div className="w-screen max-w-3xl px-16">
      <Carousel {...args}>
        <CarouselContent>
          {offers.map((offer) => (
            <CarouselItem key={offer.partner} className="basis-1/2">
              <OfferSlide offer={offer} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Next slide' })).toBeEnabled())
    await expect(canvas.getAllByRole('group')).toHaveLength(offers.length)
  },
}

/** `orientation="vertical"` stacks the slides; the content needs a fixed height. */
export const Vertical: Story = {
  args: { orientation: 'vertical', opts: { align: 'start' } },
  render: (args) => (
    <div className="w-screen max-w-md px-4 py-16">
      <Carousel {...args}>
        <CarouselContent className="h-56">
          {offers.map((offer) => (
            <CarouselItem key={offer.partner}>
              <OfferSlide offer={offer} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const next = canvas.getByRole('button', { name: 'Next slide' })
    await waitFor(() => expect(next).toBeEnabled())
    await userEvent.click(next)
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Previous slide' })).toBeEnabled(),
    )
  },
}

/** With one slide there is nothing to step to: both buttons are disabled and nothing drags. */
export const SingleSlide: Story = {
  render: (args) => (
    <div className="w-screen max-w-xl px-16">
      <Carousel {...args}>
        <CarouselContent>
          <CarouselItem>
            <OfferSlide offer={offers[0]!} />
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('button', { name: 'Previous slide' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Next slide' })).toBeDisabled()
    await expect(canvasElement.querySelector('[data-slot="carousel-content"]')).not.toHaveAttribute(
      'data-draggable',
    )
  },
}
