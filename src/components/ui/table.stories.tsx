import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './table'

const advisors = [
  { name: 'Camille Fontaine', role: 'Agency owner', email: 'camille@northwind.example' },
  { name: 'Idris Okafor', role: 'Advisor', email: 'idris@northwind.example' },
  { name: 'Marta Lindqvist', role: 'Advisor', email: 'marta@northwind.example' },
  { name: 'Tomas Rivera', role: 'Agency manager', email: 'tomas@northwind.example' },
]

const sales = [
  { partner: 'Aurelia Cruises', bookings: 42, sales: '$318,400' },
  { partner: 'Harbourline Hotels', bookings: 67, sales: '$96,250' },
  { partner: 'Summit Rail Journeys', bookings: 18, sales: '$54,900' },
]

function AdvisorRows({ selected }: { selected?: string }) {
  return (
    <>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Name</TableHead>
          <TableHead scope="col">Role</TableHead>
          <TableHead scope="col">Email</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {advisors.map((advisor) => (
          <TableRow
            key={advisor.email}
            data-state={advisor.name === selected ? 'selected' : undefined}
            aria-selected={selected ? advisor.name === selected : undefined}
          >
            <TableCell>{advisor.name}</TableCell>
            <TableCell>{advisor.role}</TableCell>
            <TableCell>{advisor.email}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </>
  )
}

const meta = {
  title: 'Table & List/Table',
  component: Table,
  subcomponents: {
    TableHeader,
    TableBody,
    TableFooter,
    TableRow,
    TableHead,
    TableCell,
    TableCaption,
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `
The HTML table with the portal's spacing, row lines, hover and selected colours. \`DataTable\` is built from these parts.

**Use it for** a small, fixed table that needs no behaviour: a comparison of plans, or a summary with a total row.

**Don't use it for** records that are sorted, paged, loading or empty (use \`DataTable\`), a list of records on a phone (use \`DataList\`), or label and value pairs (use \`DescriptionList\`).

**Accessibility** The parts are the real \`table\`, \`thead\`, \`tbody\`, \`tfoot\`, \`th\`, \`td\` and \`caption\` elements, so a screen reader announces rows, columns and headers. \`TableCaption\` names the table. \`TableHead\` sets no \`scope\`, so pass \`scope="col"\` or \`scope="row"\` yourself. A wide table scrolls sideways inside its wrapper instead of widening the page.
`,
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

/** A header row and body rows; a row is highlighted under the pointer. */
export const Default: Story = {
  render: (args) => (
    <Table {...args}>
      <AdvisorRows />
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('columnheader')).toHaveLength(3)
    await expect(canvas.getAllByRole('row')).toHaveLength(advisors.length + 1)
  },
}

/** `TableCaption` names the table, for readers and screen readers alike. */
export const WithCaption: Story = {
  render: (args) => (
    <Table {...args}>
      <TableCaption>Advisors at Northwind Travel</TableCaption>
      <AdvisorRows />
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Advisors at Northwind Travel' })).toBeVisible()
  },
}

/** `TableFooter` holds a total row, and each row starts with a row header. */
export const WithFooter: Story = {
  render: (args) => (
    <Table {...args}>
      <TableCaption>Sales by preferred partner, year to date</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Partner</TableHead>
          <TableHead scope="col" className="text-right">
            Bookings
          </TableHead>
          <TableHead scope="col" className="text-right">
            Sales
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((row) => (
          <TableRow key={row.partner}>
            <TableHead scope="row">{row.partner}</TableHead>
            <TableCell className="text-right tabular-nums">{row.bookings}</TableCell>
            <TableCell className="text-right tabular-nums">{row.sales}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableHead scope="row">Total</TableHead>
          <TableCell className="text-right tabular-nums">127</TableCell>
          <TableCell className="text-right tabular-nums">$469,550</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: 'Total' })).toBeVisible()
  },
}

/** `data-state="selected"` on a `TableRow` gives it the selected colours. */
export const SelectedRow: Story = {
  render: (args) => (
    <Table {...args}>
      <AdvisorRows selected="Idris Okafor" />
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('row', { name: /Idris Okafor/ })).toHaveAttribute(
      'data-state',
      'selected',
    )
  },
}

/** With no rows, one cell across every column says so. */
export const Empty: Story = {
  render: (args) => (
    <Table {...args}>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Name</TableHead>
          <TableHead scope="col">Role</TableHead>
          <TableHead scope="col">Email</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={3} className="text-muted-foreground h-24 text-center">
            No advisors have been added to this agency yet.
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
}

/** Cells never wrap, so a table wider than its space scrolls sideways inside its wrapper. */
export const WideContent: Story = {
  render: (args) => (
    <div className="max-w-sm">
      <Table {...args}>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Offer</TableHead>
            <TableHead scope="col">Partner</TableHead>
            <TableHead scope="col">Travel window</TableHead>
            <TableHead scope="col">Terms</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Mediterranean spring sailings with bonus commission</TableCell>
            <TableCell>Aurelia Cruises</TableCell>
            <TableCell>1 April to 31 October</TableCell>
            <TableCell>New balcony and suite bookings only, not combinable with groups</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Third night on the house</TableCell>
            <TableCell>Harbourline Hotels</TableCell>
            <TableCell>All year</TableCell>
            <TableCell>City stays of three nights or more</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const wrapper = canvasElement.querySelector('[data-slot="table-container"]')!
    await expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth)
  },
}
