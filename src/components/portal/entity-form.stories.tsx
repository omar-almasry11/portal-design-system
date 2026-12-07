import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import { hotelSample, sampleFields, sampleSections, tourSample } from './fixtures/sample-form'
import { EntityForm } from './entity-form'

// `EntityForm` is generic over its section union, so annotate the meta rather than using
// `satisfies` — otherwise TS tries to pin `TSection` on the meta object itself and the
// per-story `sections` args stop type-checking.
const meta: Meta<typeof EntityForm> = {
  title: 'Forms/EntityForm',
  component: EntityForm,
  parameters: {
    docs: {
      description: {
        component: `The shared shell for editing a record. From a list of sections and fields it draws the whole page: \`FormActionBar\` at the top, \`FormSectionRail\` beside it, a card per section with its fields (through \`FieldRenderer\`), and \`UnsavedChangesGuard\` around it all. The shell owns failure feedback; the page owns what happens after a successful save (\`onSuccess\`).

**Use it for** every page that edits a record, such as an organisation's profile or a user's own profile.

**Don't use it for** a search or filter bar (use \`SearchFilterBar\`).

**Accessibility** When a save fails, focus moves to the error summary (\`FormErrorSummary\`), which links to each card and field with a problem. Each such card says how many fields need attention, each field shows its message, and its rail link gains "has errors".`,
      },
    },
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/profile/edit' } },
  },
  tags: ['autodocs'],
  args: {
    title: 'Edit Profile',
    backHref: '/profile',
    sections: sampleSections('hotel'),
    fields: sampleFields('hotel'),
    defaultValues: hotelSample,
    onSubmit: fn(async () => ({ ok: true })),
  },
}

export default meta
type Story = StoryObj<typeof meta>

/**
 * Every hotel section renders, in both the rail and the pane: seven, including Social Media.
 * Payment Information is not one of them: it is for every variant but hotel.
 */
export const HotelVariant: Story = {
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const nav = within(canvas.getByRole('navigation', { name: 'Form sections' }))
    expect(nav.getAllByRole('link')).toHaveLength(7)
    expect(canvas.getByRole('heading', { name: 'Room Details' })).toBeVisible()
    expect(canvas.getByRole('heading', { name: 'Profile Details' })).toBeVisible()
    expect(canvas.queryByRole('heading', { name: 'Payment Information' })).toBeNull()
  },
}

/**
 * Switching variant changes the sections, the registry mechanism end to end. Seven remain: the
 * hotel-only Room Details and Document Uploads are gated out by `categories`, while Payment
 * Information (hidden for hotels by `excludeCategories`) and Itinerary Highlights are added.
 */
export const TourVariant: Story = {
  args: {
    sections: sampleSections('tour'),
    fields: sampleFields('tour'),
    defaultValues: tourSample,
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const nav = within(canvas.getByRole('navigation', { name: 'Form sections' }))
    expect(nav.getAllByRole('link')).toHaveLength(7)
    expect(canvas.queryByRole('heading', { name: 'Room Details' })).toBeNull()
    expect(canvas.queryByRole('heading', { name: 'Document Uploads' })).toBeNull()
    expect(canvas.getByRole('heading', { name: 'Payment Information' })).toBeVisible()
    expect(canvas.getByRole('heading', { name: 'Itinerary Highlights' })).toBeVisible()
  },
}

/** Editing marks the form dirty. */
export const BecomesDirtyOnEdit: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Assert the absence first — otherwise a regression that hardcoded `isDirty={true}`
    // would still pass this story.
    expect(canvas.queryByText('Unsaved changes')).toBeNull()
    await userEvent.type(canvas.getByLabelText('Tagline'), '!')
    await waitFor(() => expect(canvas.getByText('Unsaved changes')).toBeVisible())
  },
}

/** Save submits the collected values. */
export const SubmitsValues: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const save = canvas.getByRole('button', { name: 'Save' })
    await userEvent.click(save)
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledOnce())
    await waitFor(() =>
      expect(save.querySelector('[data-slot="save-status-icon"]')).toHaveAttribute(
        'data-state',
        'success',
      ),
    )
    expect(save).toBeDisabled()
    save.click()
    expect(args.onSubmit).toHaveBeenCalledOnce()
    await waitFor(
      () =>
        expect(save.querySelector('[data-slot="save-status-icon"]')).toHaveAttribute(
          'data-state',
          'idle',
        ),
      { timeout: 2000 },
    )
    expect(save).toBeEnabled()
  },
}

/** A rapid double click cannot start two concurrent saves. */
export const GuardsAgainstRepeatedSubmits: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  args: {
    onSubmit: fn(
      () =>
        new Promise<{ ok: true }>((resolve) => {
          setTimeout(() => resolve({ ok: true }), 100)
        }),
    ),
  },
  play: async ({ args, canvasElement }) => {
    const save = within(canvasElement).getByRole('button', { name: 'Save' })
    await userEvent.dblClick(save)
    expect(args.onSubmit).toHaveBeenCalledOnce()
    expect(save).toBeDisabled()
    await waitFor(() =>
      expect(save.querySelector('[data-slot="save-status-icon"]')).toHaveAttribute(
        'data-state',
        'success',
      ),
    )
  },
}

/** A 422-shaped response maps onto the offending field rather than a generic banner. */
export const MapsServerErrorsToFields: Story = {
  args: {
    onSubmit: fn(async () => ({
      ok: false,
      errors: [{ field: 'tagline', message: 'Tagline is already in use.' }],
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))

    // Scope to the Tagline field's own item, not just "somewhere on screen" — a regression
    // that rendered the server message only inside the banner would satisfy an unscoped
    // assertion unchanged. `FormLabel`'s `htmlFor` resolves to the input via `FormControl`.
    const taglineInput = canvas.getByLabelText('Tagline')
    const taglineItem = within(taglineInput.closest('[data-slot="form-item"]') as HTMLElement)
    await waitFor(() => expect(taglineItem.getByText('Tagline is already in use.')).toBeVisible())

    // The summary names the field and links to it, under a link to its card; the card is
    // outlined and says how many of its fields need attention.
    const alert = within(canvas.getByRole('alert'))
    expect(alert.getByRole('link', { name: 'Profile Details' })).toHaveAttribute(
      'href',
      '#profile_details',
    )
    expect(alert.getByRole('link', { name: 'Tagline: Tagline is already in use.' })).toBeVisible()
    const card = within(canvasElement.querySelector('section#profile_details') as HTMLElement)
    expect(card.getByText('1 field needs attention')).toBeVisible()

    // The rail must reflect the failure too, and not by colour alone: Tagline lives in
    // Profile Details, so that link's accessible name gains the "has errors" text.
    const nav = within(canvas.getByRole('navigation', { name: 'Form sections' }))
    await waitFor(() =>
      expect(nav.getByRole('link', { name: /Profile Details has errors/ })).toBeVisible(),
    )
  },
}

/** A submit that rejects — a network failure, an unhandled exception — must still surface
 * to the user rather than leaving a failed save indistinguishable from a successful one. */
export const SurfacesThrownError: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  args: {
    onSubmit: fn(async () => {
      throw new Error('boom')
    }),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(
        canvas.getByText("We couldn't reach the server. Your changes have not been saved."),
      ).toBeVisible(),
    )
    expect(canvas.getByRole('alert')).toBeVisible()
  },
}

/**
 * A server error naming a field with no flat control (`first_name` lives on
 * `contacts.repeatable.itemFields`, not the flat field list) would otherwise vanish silently.
 * It surfaces inside the summary banner instead.
 */
export const SurfacesUnmatchedServerErrors: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  args: {
    onSubmit: fn(async () => ({
      ok: false,
      errors: [{ field: 'first_name', message: 'First name is required.' }],
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    const alert = within(canvas.getByRole('alert'))
    await waitFor(() => expect(alert.getByText('First name is required.')).toBeVisible())
  },
}

/**
 * A failed submit must be visible to a sighted user, not only announced. Save sits in a
 * sticky bar that can be a long way from the banner, so focus moves to the banner —
 * without that, the only change on screen is off-viewport.
 */
export const FocusesSummaryOnFailure: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  args: {
    onSubmit: fn(async () => ({
      ok: false,
      errors: [{ field: 'tagline', message: 'Tagline is already in use.' }],
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(canvas.getByRole('alert')).toHaveFocus())
  },
}

/**
 * Selecting a field in the error summary takes the user to it with the cursor in it, and fixing
 * it takes it off the summary, which goes once nothing is left.
 */
export const ErrorSummaryLinksToTheField: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  args: {
    onSubmit: fn(async () => ({
      ok: false,
      errors: [{ field: 'tagline', message: 'Tagline is already in use.' }],
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    const link = await canvas.findByRole('link', { name: 'Tagline: Tagline is already in use.' })

    await userEvent.click(link)
    const tagline = canvas.getByLabelText('Tagline')
    await waitFor(() => expect(tagline).toHaveFocus())

    await userEvent.type(tagline, ' again')
    await waitFor(() => expect(canvas.queryByRole('alert')).toBeNull())
  },
}

/** A `custom` section renders its supplied node instead of a field list. */
export const RendersCustomBody: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  args: {
    customBodies: { document_uploads: <p>Upload body placeholder</p> },
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('Upload body placeholder')).toBeVisible()
  },
}

/**
 * A `fields` section renders both: its registry fields, then the custom body appended
 * after them. Media needs exactly this: a real `media_videos` control plus an image
 * library the record has no column for.
 */
export const AppendsCustomBodyToFields: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  args: {
    customBodies: { media: <p>Image library placeholder</p> },
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // The media card's Videos field (its paste box), then the custom body after it.
    expect(canvas.getByLabelText('Videos')).toBeVisible()
    expect(canvas.getByText('Image library placeholder')).toBeVisible()
  },
}

/** Crossing the action bar's sticky threshold must not resize it and move the section rail. */
export const StickyTransitionKeepsGeometryStable: Story = {
  // Off the Docs page, which would otherwise render fifteen full forms; still a story and a test.
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const heading = canvas.getByRole('heading', { name: 'Edit Profile' })
    const actionBar = heading.closest('.sticky') as HTMLElement

    window.scrollTo(0, 0)
    await waitFor(() => expect(window.scrollY).toBe(0))

    const heightBefore = actionBar.getBoundingClientRect().height
    expect(getComputedStyle(actionBar).paddingTop).toBe('24px')
    expect(getComputedStyle(actionBar.firstElementChild!).rowGap).toBe('24px')
    const documentTop = actionBar.getBoundingClientRect().top + window.scrollY

    // `FormActionBar` sticks 80px below the page header. Move one pixel past that
    // boundary and wait for the browser's native sticky position to settle.
    window.scrollTo(0, Math.ceil(documentTop - 80 + 1))
    await waitFor(() => expect(actionBar.getBoundingClientRect().top).toBeCloseTo(80, 0))

    expect(actionBar.getBoundingClientRect().height).toBeCloseTo(heightBefore, 0)
    expect(getComputedStyle(actionBar).boxShadow).toBe('none')

    // Keep scrolling after both sticky elements engage. A rail taller than its remaining
    // viewport used to slide upward at this point, hiding its first links under the bar.
    window.scrollTo(0, Math.ceil(documentTop + 600))
    const railElement = canvas.getByRole('navigation', { name: 'Form sections' })
    await waitFor(() =>
      expect(railElement.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        actionBar.getBoundingClientRect().bottom,
      ),
    )

    const rail = railElement.getBoundingClientRect()
    const railStyle = getComputedStyle(railElement)
    expect(railStyle.overflowY).toBe('auto')
    expect(Number.parseFloat(railStyle.maxHeight)).toBeLessThanOrEqual(
      window.innerHeight - actionBar.getBoundingClientRect().bottom - 15,
    )
    expect(
      rail.top,
      `section rail top ${rail.top}px must clear action bar bottom ${actionBar.getBoundingClientRect().bottom}px`,
    ).toBeGreaterThanOrEqual(actionBar.getBoundingClientRect().bottom)
  },
}
