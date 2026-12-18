import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { expect, screen, waitFor } from 'storybook/test'

import { ConfirmDialog } from '@/components/portal/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/portal/data-table'
import { PageHeader } from '@/components/portal/page-header'
import { PageShell } from '@/components/portal/page-shell'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { Tag } from '@/components/ui/tag'

type Offer = {
  id: string
  title: string
  travelDates: string
  status: 'published' | 'draft'
}

const OFFERS: Offer[] = [
  {
    id: 'offer-1',
    title: 'Fourth night free at the lagoon villas',
    travelDates: '1 May to 30 June',
    status: 'published',
  },
  {
    id: 'offer-2',
    title: 'Resort credit for winter sun stays',
    travelDates: '1 November to 28 February',
    status: 'published',
  },
  {
    id: 'offer-3',
    title: 'Advisor rates for spring familiarisation stays',
    travelDates: '15 March to 30 April',
    status: 'draft',
  },
]

/** A partner's own offers, each with a Delete action that asks first and reports afterwards. */
function PartnerOffers({ offers: initialOffers }: { offers: Offer[] }) {
  const [offers, setOffers] = useState(initialOffers)
  const [pending, setPending] = useState<Offer | null>(null)

  const deleteOffer = () => {
    if (!pending) return
    setOffers((current) => current.filter((offer) => offer.id !== pending.id))
    toast.success(`"${pending.title}" was deleted`)
    setPending(null)
  }

  const columns: DataTableColumn<Offer>[] = [
    {
      key: 'title',
      header: 'Offer',
      cell: (offer) => <span className="font-medium">{offer.title}</span>,
    },
    { key: 'dates', header: 'Travel dates', cell: (offer) => offer.travelDates },
    {
      key: 'status',
      header: 'Status',
      cell: (offer) =>
        offer.status === 'published' ? (
          <Tag variant="success">Published</Tag>
        ) : (
          <Tag variant="secondary">Draft</Tag>
        ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      align: 'right',
      cell: (offer) => (
        <Button
          variant="outline"
          size="sm"
          aria-label={`Delete ${offer.title}`}
          onClick={() => setPending(offer)}
        >
          <Trash2 aria-hidden />
          Delete
        </Button>
      ),
    },
  ]

  return (
    <PageShell>
      <PageHeader
        title="Your offers"
        description="The offers Palmwick Resorts shares with Ensemble advisors."
      />
      <DataTable<Offer>
        columns={columns}
        rows={offers}
        getRowKey={(offer) => offer.id}
        emptyTitle="No offers yet"
        emptyDescription="Offers you create appear here."
      />
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
        tone="destructive"
        title="Delete this offer?"
        description={
          pending
            ? `Advisors will no longer see "${pending.title}". This can't be undone.`
            : 'Advisors will no longer see this offer.'
        }
        confirmLabel="Delete offer"
        onConfirm={deleteOffer}
      />
      {/* The portal mounts the toast host once, in the root layout; a story has to bring its own. */}
      <Toaster containerAriaLabel="Status messages" />
    </PageShell>
  )
}

const meta = {
  title: 'Patterns/Confirmation and feedback',
  component: PartnerOffers,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
How the portal handles an action that loses data: ask first, then say what happened. Any page with a delete or remove action uses it; shown here on a partner's list of offers.

**Built from** \`PageShell\`, \`PageHeader\`, \`DataTable\`, \`Tag\`, \`Button\`, \`ConfirmDialog\`, \`Toaster\`

**Rules**

- Every "are you sure?" is a \`ConfirmDialog\`; use \`tone="destructive"\` when data is lost.
- The confirm label names the action ("Delete offer"), never "OK".
- The dialog opens on Cancel, so Enter never confirms by accident, and the close button, a click outside and Escape all cancel.
- A toast confirms something that has already happened; a validation error goes on its field, not in a toast.
- The \`Toaster\` is mounted once, in the root layout.
`,
      },
    },
  },
  args: { offers: OFFERS },
} satisfies Meta<typeof PartnerOffers>

export default meta
type Story = StoryObj<typeof meta>

const DELETE_FIRST = 'Delete Fourth night free at the lagoon villas'

/** Delete opens the dialog on Cancel, the safe choice. Nothing is deleted yet. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: DELETE_FIRST }))

    const dialog = await screen.findByRole('alertdialog', { name: 'Delete this offer?' })
    await expect(dialog).toHaveTextContent('Fourth night free at the lagoon villas')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus())
    // The page behind an open dialog is hidden from roles, so the row is found by its text.
    await expect(canvas.getByText('Fourth night free at the lagoon villas')).toBeInTheDocument()
  },
}

/** Confirming removes the offer from the list and a toast reports it. */
export const Confirmed: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: DELETE_FIRST }))
    await screen.findByRole('alertdialog', { name: 'Delete this offer?' })

    await userEvent.click(screen.getByRole('button', { name: 'Delete offer' }))

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await waitFor(() =>
      expect(
        screen.getByText('"Fourth night free at the lagoon villas" was deleted'),
      ).toBeVisible(),
    )
    await expect(canvas.queryByRole('button', { name: DELETE_FIRST })).toBeNull()
    await expect(canvas.getAllByRole('row')).toHaveLength(3)
  },
}

/** Cancelling closes the dialog and leaves the list as it was, with no message. */
export const Cancelled: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: DELETE_FIRST }))
    await screen.findByRole('alertdialog', { name: 'Delete this offer?' })

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await expect(canvas.getAllByRole('row')).toHaveLength(4)
    await expect(screen.queryByText(/was deleted/)).toBeNull()
  },
}
