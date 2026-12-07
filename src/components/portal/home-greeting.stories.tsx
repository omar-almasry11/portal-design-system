import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import en from '@/i18n/messages/en.json'
import fr from '@/i18n/messages/fr.json'

import { HomeGreeting } from './home-greeting'

/** A moment in the reader's own time zone. */
const at = (month: number, day: number, hour: number) => new Date(2026, month - 1, day, hour)

const meta = {
  title: 'Features/Home/HomeGreeting',
  component: HomeGreeting,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `The home page greeting: the brand beach illustration, then "Good morning", "Good afternoon" or "Good evening" by the reader's own clock, or the day's greeting on a holiday, then the user's name, linked to their profile when they may open it.

**Use it for** the top of the home page only. The greetings are read on the server in the reader's language and passed in as \`greetings\`.

**Don't use it for** a page title; use \`PageHeader\`. For a message with a call to action, use \`Banner\`.

**Accessibility** The line is a paragraph, not a heading. The illustration is decorative and hidden from assistive technology. The server renders the line invisible and the browser shows it with the right greeting, so a wrong one is never shown.`,
      },
    },
  },
  tags: ['autodocs'],
  args: {
    greetings: en.Home.greeting,
    name: 'Jordan Example',
    profileHref: '/profile',
    now: at(3, 10, 9),
  },
} satisfies Meta<typeof HomeGreeting>

export default meta
type Story = StoryObj<typeof meta>

/** Before noon: "Good morning", then the name, linked to the user's profile. */
export const Morning: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^Good morning,/)).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Jordan Example' })).toHaveAttribute(
      'href',
      '/profile',
    )
  },
}

/** From noon to 6 pm. */
export const Afternoon: Story = {
  args: { now: at(3, 10, 14) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^Good afternoon,/)).toBeVisible()
  },
}

/** From 6 pm. */
export const Evening: Story = {
  args: { now: at(3, 10, 20) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^Good evening,/)).toBeVisible()
  },
}

/** A holiday has its own greeting all day: here Christmas. */
export const Holiday: Story = {
  args: { now: at(12, 25, 9) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^Merry Christmas,/)).toBeVisible()
  },
}

/** The greetings in French. */
export const French: Story = {
  args: { greetings: fr.Home.greeting, now: at(3, 10, 20) },
  globals: { locale: 'fr' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^Bonsoir,/)).toBeVisible()
  },
}

/** A user who may not open their profile: the name is plain text. */
export const WithoutProfileLink: Story = {
  args: { profileHref: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Jordan Example')).toBeVisible()
    await expect(canvas.queryByRole('link')).toBeNull()
  },
}

/** When the user's record cannot be read, the greeting stands alone. */
export const WithoutName: Story = {
  args: { name: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Good morning')).toBeVisible()
  },
}
