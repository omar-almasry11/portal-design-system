import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { MoreHorizontal } from 'lucide-react'
import { expect, fn, waitFor, within } from 'storybook/test'

import { Button } from './button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './dropdown-menu'

const onSelect = fn()

function RowActionsTrigger() {
  return (
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon-sm" aria-label="Actions for Northwind Travel">
        <MoreHorizontal aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
  )
}

const meta = {
  title: 'Overlay/DropdownMenu',
  component: DropdownMenu,
  subcomponents: {
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
    DropdownMenuPortal,
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
A menu of actions that opens from a button. In the portal it holds the actions for one company in the admin companies list.

**Use it for** a short list of actions on one row or card, view options that can be ticked, or a single choice such as a sort order.

**Don't use it for** choosing a value in a form (use \`Select\`), or for free content such as a small form (use \`Popover\`).

**Accessibility** Radix gives the trigger \`aria-haspopup\` and \`aria-expanded\`; Enter, Space or the down arrow opens the menu. Inside, arrow keys move between items, typing jumps to a matching item, and Escape closes it and returns focus to the trigger. Items have the \`menuitem\`, \`menuitemcheckbox\` or \`menuitemradio\` role. An icon trigger needs its own \`aria-label\`.
`,
      },
    },
  },
  tags: ['autodocs'],
  beforeEach: () => onSelect.mockClear(),
} satisfies Meta<typeof DropdownMenu>

export default meta
type Story = StoryObj<typeof meta>

/** Row actions behind an icon button. Choosing one runs it and closes the menu. */
export const Default: Story = {
  render: (args) => (
    <DropdownMenu {...args}>
      <RowActionsTrigger />
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onSelect('view')}>View profile</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onSelect('assign')}>Assign user</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onSelect('inactive')}>Set inactive</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: 'Actions for Northwind Travel' })

    await userEvent.click(trigger)
    // The menu fades in, so it is in the page a moment before it is visible.
    const menu = await page.findByRole('menu')
    await waitFor(() => expect(menu).toBeVisible())
    await expect(page.getAllByRole('menuitem')).toHaveLength(3)

    await userEvent.click(page.getByRole('menuitem', { name: 'Assign user' }))
    await expect(onSelect).toHaveBeenCalledWith('assign')
    await waitFor(() => expect(page.queryByRole('menu')).toBeNull())
  },
}

/**
 * Labelled groups split by a separator, with shortcuts, a disabled item and a destructive one
 * kept apart at the end.
 */
export const Grouped: Story = {
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Agency actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Northwind Travel</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => onSelect('edit')}>
            Edit profile
            <DropdownMenuShortcut>E</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onSelect('invite')}>
            Invite an advisor
            <DropdownMenuShortcut>I</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>Download statement (none yet)</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => onSelect('remove')}>
          Remove agency
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Agency actions' }))
    await page.findByRole('menu')
    await expect(page.getByRole('menuitem', { name: /Download statement/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await expect(page.getByRole('menuitem', { name: 'Remove agency' })).toHaveAttribute(
      'data-variant',
      'destructive',
    )
  },
}

function ColumnsExample() {
  const [columns, setColumns] = useState({ email: true, role: true, lastSignIn: false })
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Columns</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>Show in the advisor list</DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          checked={columns.email}
          onCheckedChange={(email) => setColumns({ ...columns, email })}
          onSelect={(event) => event.preventDefault()}
        >
          Email
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={columns.role}
          onCheckedChange={(role) => setColumns({ ...columns, role })}
          onSelect={(event) => event.preventDefault()}
        >
          Role
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={columns.lastSignIn}
          onCheckedChange={(lastSignIn) => setColumns({ ...columns, lastSignIn })}
          onSelect={(event) => event.preventDefault()}
        >
          Last sign-in
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Items that tick on and off. The menu stays open so several can be changed in one go. */
export const Checkboxes: Story = {
  render: () => <ColumnsExample />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Columns' }))
    const lastSignIn = await page.findByRole('menuitemcheckbox', { name: 'Last sign-in' })
    await expect(lastSignIn).toHaveAttribute('aria-checked', 'false')

    await userEvent.click(lastSignIn)
    await waitFor(() => expect(lastSignIn).toHaveAttribute('aria-checked', 'true'))
    await waitFor(() => expect(page.getByRole('menu')).toBeVisible())
  },
}

function SortExample() {
  const [sort, setSort] = useState('newest')
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Sort offers</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="ending">Ending soonest</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="partner">Partner name</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** One choice out of several, such as a sort order. */
export const RadioGroup: Story = {
  render: () => <SortExample />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole('button', { name: 'Sort offers' })

    await userEvent.click(trigger)
    await userEvent.click(await page.findByRole('menuitemradio', { name: 'Ending soonest' }))
    await waitFor(() => expect(page.queryByRole('menu')).toBeNull())

    await userEvent.click(trigger)
    await expect(
      await page.findByRole('menuitemradio', { name: 'Ending soonest' }),
    ).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByRole('menuitemradio', { name: 'Newest first' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
  },
}

/** A submenu for a second level of choices. `inset` lines up items that have no icon or tick. */
export const Submenu: Story = {
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Advisor actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuItem inset onSelect={() => onSelect('view')}>
          View profile
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger inset>Change role</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              <DropdownMenuItem onSelect={() => onSelect('role-advisor')}>Advisor</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onSelect('role-manager')}>
                Agency manager
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onSelect('role-owner')}>
                Agency owner
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body)

    await userEvent.click(canvas.getByRole('button', { name: 'Advisor actions' }))
    await userEvent.click(await page.findByRole('menuitem', { name: 'Change role' }))
    await userEvent.click(await page.findByRole('menuitem', { name: 'Agency manager' }))

    await expect(onSelect).toHaveBeenCalledWith('role-manager')
    await waitFor(() => expect(page.queryByRole('menu')).toBeNull())
  },
}
