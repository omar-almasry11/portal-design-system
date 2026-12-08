import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor, within } from 'storybook/test'

import { Button } from './button'
import { Checkbox } from './checkbox'
import { Label } from './label'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './sheet'

const sections = ['Home', 'Partners', 'Offers', 'Marketing', 'Learning', 'Agency profile']

function MenuLinks({ repeat = 1 }: { repeat?: number }) {
  return (
    <nav aria-label="Portal sections" className="grid gap-1 px-4">
      {Array.from({ length: repeat }, () => sections)
        .flat()
        .map((section, index) => (
          <a
            key={index}
            href="#section"
            className="text-copy-16 hover:bg-surface-hover rounded-md px-2 py-2"
          >
            {section}
          </a>
        ))}
    </nav>
  )
}

function Example({ side }: { side?: 'top' | 'right' | 'bottom' | 'left' }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open menu</Button>
      </SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Member Portal</SheetTitle>
          <SheetDescription>Northwind Travel</SheetDescription>
        </SheetHeader>
        <MenuLinks />
      </SheetContent>
    </Sheet>
  )
}

const meta = {
  title: 'Overlay/Sheet',
  component: Sheet,
  subcomponents: {
    SheetTrigger,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
    SheetClose,
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A panel that slides in from an edge of the screen over the dimmed page. In the portal it holds the phone navigation menu of \`PortalHeader\`.

**Use it for** navigation or filters on a small screen, or a secondary side panel.

**Don't use it for** a message or a short form in the middle of the page (use \`Dialog\`), a confirmation (use \`ConfirmDialog\`), or a small panel beside its trigger (use \`Popover\`).

**Accessibility** It is a Radix dialog: it has the \`dialog\` role, is named by \`SheetTitle\` (keep one, visually hidden if need be), keeps focus inside and returns it to the trigger on close. Escape, a click on the dimmed page and the close button all close it. The close button is named "Close" in the reader's language.
`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Sheet>

export default meta
type Story = StoryObj<typeof meta>

/** From the right, the default side. The close button, Escape and the dimmed page close it. */
export const Default: Story = {
  render: () => <Example />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: 'Open menu' })

    await userEvent.click(trigger)
    const sheet = await page.findByRole('dialog', { name: 'Member Portal' })
    await expect(within(sheet).getByRole('link', { name: 'Partners' })).toBeVisible()

    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())

    await userEvent.click(trigger)
    await page.findByRole('dialog')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
    await expect(trigger).toHaveFocus()
  },
}

/** `side="left"`: where the phone menu of the portal opens. */
export const Left: Story = {
  render: () => <Example side="left" />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }))
    const sheet = await page.findByRole('dialog', { name: 'Member Portal' })
    await waitFor(() => expect(Math.round(sheet.getBoundingClientRect().left)).toBe(0))
  },
}

/** `side="top"`: full width, as tall as its content. */
export const Top: Story = {
  render: () => <Example side="top" />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }))
    const sheet = await page.findByRole('dialog', { name: 'Member Portal' })
    await waitFor(() => expect(Math.round(sheet.getBoundingClientRect().top)).toBe(0))
  },
}

/** `side="bottom"`, with a footer whose buttons close the sheet through `SheetClose`. */
export const BottomWithFooter: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Filter offers</Button>
      </SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Filter offers</SheetTitle>
          <SheetDescription>Choose the kinds of partner to show.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-3 px-4">
          {['Cruise lines', 'Hotels and resorts', 'Rail journeys'].map((label, index) => (
            <div key={label} className="flex items-center gap-2">
              <Checkbox id={`filter-${index}`} defaultChecked={index === 0} />
              <Label htmlFor={`filter-${index}`}>{label}</Label>
            </div>
          ))}
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button>Show offers</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button variant="outline">Cancel</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Filter offers' }))
    const sheet = await page.findByRole('dialog', { name: 'Filter offers' })
    await userEvent.click(within(sheet).getByRole('checkbox', { name: 'Rail journeys' }))
    await userEvent.click(within(sheet).getByRole('button', { name: 'Show offers' }))
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
  },
}

/** `showCloseButton={false}` for content that draws its own way out; Escape still closes it. */
export const WithoutCloseButton: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open menu</Button>
      </SheetTrigger>
      <SheetContent showCloseButton={false}>
        <SheetHeader>
          <SheetTitle>Member Portal</SheetTitle>
        </SheetHeader>
        <MenuLinks />
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Close menu</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }))
    const sheet = await page.findByRole('dialog', { name: 'Member Portal' })
    await expect(within(sheet).queryByRole('button', { name: 'Close' })).toBeNull()

    await userEvent.click(within(sheet).getByRole('button', { name: 'Close menu' }))
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
  },
}

/** A long menu scrolls inside the sheet when its body is given `overflow-y-auto`. */
export const LongContent: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open menu</Button>
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>Member Portal</SheetTitle>
        </SheetHeader>
        <div data-testid="sheet-body" className="min-h-0 flex-1 overflow-y-auto pb-4">
          <MenuLinks repeat={6} />
        </div>
      </SheetContent>
    </Sheet>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }))
    const body = await page.findByTestId('sheet-body')
    await waitFor(() => expect(body.scrollHeight).toBeGreaterThan(body.clientHeight))
    await expect(page.getByRole('button', { name: 'Close' })).toBeVisible()
  },
}
