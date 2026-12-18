import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Building2, FileText, Megaphone, Users } from 'lucide-react'
import { expect, fn, waitFor, within } from 'storybook/test'

import { Button } from './button'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './command'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

const onSelect = fn()

const partners = [
  'Velmora Cruises',
  'Quillmere Hotels',
  'Glimmerfjord Expeditions',
  'Highmoor Rail',
]

function PortalCommands() {
  return (
    <>
      <CommandInput placeholder="Search the portal" />
      <CommandList>
        <CommandEmpty>Nothing matches your search.</CommandEmpty>
        <CommandGroup heading="Go to">
          <CommandItem onSelect={() => onSelect('agency')}>
            <Building2 aria-hidden="true" />
            Agency profile
            <CommandShortcut>G A</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => onSelect('advisors')}>
            <Users aria-hidden="true" />
            Advisors
            <CommandShortcut>G D</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => onSelect('offers')}>
            <Megaphone aria-hidden="true" />
            Partner offers
            <CommandShortcut>G O</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Documents">
          <CommandItem onSelect={() => onSelect('statement')}>
            <FileText aria-hidden="true" />
            Commission statement
          </CommandItem>
          <CommandItem disabled>
            <FileText aria-hidden="true" />
            Marketing plan (not yet published)
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  )
}

const meta = {
  title: 'Overlay/Command',
  component: Command,
  subcomponents: {
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandShortcut,
    CommandSeparator,
    CommandDialog,
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A list of options that narrows as the reader types, built on cmdk. In the portal it is the list inside \`Combobox\`, the partner switcher and the filter menus of \`SearchFilterBar\`.

**Use it for** a new searchable menu in a \`Popover\`, or a search palette over the page with \`CommandDialog\`.

**Don't use it for** picking a value in a form (use \`Combobox\`, or \`Select\` for a short fixed list), or for a few actions on a row (use \`DropdownMenu\`).

**Accessibility** cmdk makes the input a combobox that controls a listbox of options. Focus stays in the input: the up and down arrow keys move the highlighted option and Enter chooses it. A disabled item is skipped. \`CommandDialog\` gives the popup a visually hidden title and description.
`,
      },
    },
  },
  tags: ['autodocs'],
  beforeEach: () => onSelect.mockClear(),
} satisfies Meta<typeof Command>

export default meta
type Story = StoryObj<typeof meta>

/** Grouped options with icons, shortcuts and one disabled item. Typing filters the list. */
export const Default: Story = {
  render: (args) => (
    <Command {...args} label="Search the portal" className="w-80 border">
      <PortalCommands />
    </Command>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox')
    await expect(canvas.getAllByRole('option')).toHaveLength(5)
    await expect(canvas.getByRole('option', { name: /Marketing plan/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await userEvent.type(input, 'advis')
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(1))

    await userEvent.keyboard('{Enter}')
    await expect(onSelect).toHaveBeenCalledWith('advisors')
  },
}

/** When nothing matches, `CommandEmpty` says so in place of the list. */
export const Empty: Story = {
  render: Default.render,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'timetable')
    await expect(await canvas.findByText('Nothing matches your search.')).toBeVisible()
    await expect(canvas.queryAllByRole('option')).toHaveLength(0)
  },
}

function PartnerSwitcher() {
  const [open, setOpen] = useState(false)
  const [partner, setPartner] = useState(partners[0])
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">{partner}</Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="p-0" aria-label="Switch partner">
        <Command>
          <CommandInput placeholder="Search partners" />
          <CommandList>
            <CommandEmpty>No partner found.</CommandEmpty>
            <CommandGroup>
              {partners.map((name) => (
                <CommandItem
                  key={name}
                  value={name}
                  onSelect={() => {
                    setPartner(name)
                    setOpen(false)
                  }}
                >
                  {name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

/** In a `Popover`, the way the portal uses it: here, switching between partner profiles. */
export const InAPopover: Story = {
  render: () => <PartnerSwitcher />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Velmora Cruises' }))
    await userEvent.type(await page.findByRole('combobox'), 'quill')
    await userEvent.click(await page.findByRole('option', { name: 'Quillmere Hotels' }))

    await waitFor(() => expect(page.queryByRole('listbox')).toBeNull())
    await expect(canvas.getByRole('button', { name: 'Quillmere Hotels' })).toBeVisible()
  },
}

function PaletteExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Search the portal
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search the portal"
        description="Find a page or a document."
      >
        <PortalCommands />
      </CommandDialog>
    </>
  )
}

/** `CommandDialog`: the same list as a palette in a popup over the page. */
export const Palette: Story = {
  render: () => <PaletteExample />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Search the portal' }))
    const dialog = await page.findByRole('dialog')
    await waitFor(() => expect(within(dialog).getByRole('combobox')).toHaveFocus())

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
  },
}
