import { useMemo, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'

import { Tag } from '@/components/ui/tag'
import { DataTable, type DataTableColumn, type DataTableStatus, type SortState } from './data-table'

type User = {
  id: string
  name: string
  company: string
  role: string
  status: 'Active' | 'Invited'
}

const users: User[] = [
  {
    id: '1',
    name: 'Maren Holloway',
    company: 'Brindlecove Travel',
    role: 'Advisor',
    status: 'Active',
  },
  { id: '2', name: 'Tessa Varga', company: 'Oakhollow Journeys', role: 'Owner', status: 'Active' },
  {
    id: '3',
    name: 'Rafael Quintero',
    company: 'Larkmoor Travel',
    role: 'Advisor',
    status: 'Invited',
  },
  { id: '4', name: 'Noor Haddad', company: 'Copperwick Travel', role: 'Admin', status: 'Active' },
  {
    id: '5',
    name: 'Felix Brandt',
    company: 'Thistlewick & Co',
    role: 'Advisor',
    status: 'Invited',
  },
]

const columns: DataTableColumn<User>[] = [
  { key: 'name', header: 'Name', cell: (u) => u.name, sortable: true },
  { key: 'company', header: 'Company', cell: (u) => u.company, sortable: true },
  { key: 'role', header: 'Role', cell: (u) => u.role, sortable: true },
  {
    key: 'status',
    header: 'Status',
    align: 'right',
    cell: (u) => <Tag variant={u.status === 'Active' ? 'secondary' : 'outline'}>{u.status}</Tag>,
  },
]

function Demo({ status = 'success' }: { status?: DataTableStatus }) {
  const [sort, setSort] = useState<SortState>({ key: 'name', dir: 'asc' })
  const sorted = useMemo(() => {
    const arr = [...users]
    arr.sort((a, b) => {
      const av = String(a[sort.key as keyof User])
      const bv = String(b[sort.key as keyof User])
      return sort.dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })
    return arr
  }, [sort])

  return (
    <DataTable<User>
      columns={columns}
      rows={status === 'success' ? sorted : []}
      getRowKey={(u) => u.id}
      status={status}
      sort={sort}
      onSortChange={setSort}
    />
  )
}

const meta = {
  title: 'Table & List/DataTable',
  component: Demo,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The table sibling of \`DataList\`: columns, sortable headers, four render states and the shared \`DataPagination\`. Sort and page changes are reported through callbacks; \`mp-core\` does the work.

**Use it for** records compared across columns,, as in the admin users table. Pass \`groups\` in place of \`rows\` for groups that each open with a heading row that folds its rows away.

**Don't use it for** a directory of cards (use \`DataList\`) or one record's label and value pairs (use \`DescriptionList\`).

**Accessibility** It renders a \`table\` with \`th\` header cells. A sortable header is a \`button\` in a \`th\` that carries \`aria-sort\`, so the direction is announced as well as shown. A group heading is a \`button\` with \`aria-expanded\` and \`aria-controls\`. With \`onRowClick\`, a row is in the tab order, shows the focus ring and opens on Enter.
`,
      },
    },
  },
  tags: ['autodocs'],
  argTypes: { status: { control: 'inline-radio', options: ['success', 'loading', 'error'] } },
  args: { status: 'success' },
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

/** A sortable header says its direction to a screen reader through `aria-sort` on its `th`. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const name = canvas.getByRole('columnheader', { name: 'Name' })
    await expect(name).toHaveAttribute('aria-sort', 'ascending')
    await expect(canvas.getByRole('columnheader', { name: 'Company' })).toHaveAttribute(
      'aria-sort',
      'none',
    )
    await expect(canvas.getByRole('columnheader', { name: 'Status' })).not.toHaveAttribute(
      'aria-sort',
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Name' }))
    await expect(name).toHaveAttribute('aria-sort', 'descending')
  },
}

/** With `onRowClick`, a row is reached with Tab and opened with Enter, as well as by a click. */
export const ClickableRows: StoryObj = {
  render: function ClickableRowsDemo() {
    const [opened, setOpened] = useState<string>()
    return (
      <div className="space-y-4">
        <DataTable<User>
          columns={columns}
          rows={users}
          getRowKey={(u) => u.id}
          onRowClick={(u) => setOpened(u.name)}
        />
        <p className="text-copy-14 text-foreground-secondary" role="status">
          {opened ? `Opened ${opened}` : 'No row opened yet'}
        </p>
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    const row = canvas.getByRole('row', { name: /Tessa Varga/ })
    row.focus()
    await expect(row).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('status')).toHaveTextContent('Opened Tessa Varga')
    await userEvent.click(canvas.getByRole('row', { name: /Felix Brandt/ }))
    await expect(canvas.getByRole('status')).toHaveTextContent('Opened Felix Brandt')
  },
}
export const Loading: Story = { args: { status: 'loading' } }
export const ErrorState: Story = { args: { status: 'error' } }
export const Empty: StoryObj = {
  render: () => (
    <DataTable<User> columns={columns} rows={[]} getRowKey={(u) => u.id} status="success" />
  ),
}

/**
 * Grouped (`groups` in place of `rows`): one table with one header, each group opening with a
 * heading row that folds its rows away. The columns line up across every group.
 */
export const Grouped: StoryObj = {
  render: () => (
    <DataTable<User>
      columns={columns}
      groups={[
        {
          key: 'advisors',
          title: 'Advisors',
          meta: '3 people',
          rows: users.filter((u) => u.role === 'Advisor'),
        },
        {
          key: 'others',
          title: 'Owners and admins',
          meta: '2 people',
          rows: users.filter((u) => u.role !== 'Advisor'),
        },
      ]}
      getRowKey={(u) => u.id}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const toggle = canvas.getByRole('button', { name: /Advisors/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(canvas.getByText('Maren Holloway')).toBeVisible()
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(canvas.queryByText('Maren Holloway')).not.toBeVisible()
    expect(canvas.getByText('Noor Haddad')).toBeVisible()
  },
}
