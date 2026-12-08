import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useForm } from 'react-hook-form'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import type { FormFieldDef } from '@/lib/forms/types'
import { Form } from '@/components/ui/form'
import { FieldRenderer } from './field-renderer'

/** Wraps a single field in the RHF context `FieldRenderer` requires. */
function Harness({ field }: { field: FormFieldDef }) {
  const isArrayControl = field.control === 'tags' || field.control === 'videoUrls'
  const form = useForm({ defaultValues: { [field.key]: isArrayControl ? [] : '' } })
  return (
    <Form {...form}>
      <form>
        <FieldRenderer field={field} />
      </form>
    </Form>
  )
}

const meta = {
  title: 'Forms/FieldRenderer',
  component: Harness,
  parameters: {
    docs: {
      description: {
        component: `The one place a field's declared \`control\` becomes a control. Given a field definition, it draws the label, the control, the help text and the error message, so a new field is a data entry, never a component change. It must render inside a react-hook-form \`Form\`.

**Use it for** every field of an \`EntityForm\`, and for the fields of a custom section body, as \`AddressFields\` does.

**Don't use it for** a control outside a form; use the control itself (\`Input\`, \`Combobox\`, \`DateField\`).

**Accessibility** The label points at the control, and the help and error are tied to it by \`aria-describedby\`; a field with an error gets \`aria-invalid\`. Native inputs carry \`required\`. Button pickers (select, date) cannot, so "required" is added to their name. Editing a field hides its error message.`,
      },
    },
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Harness>

export default meta
type Story = StoryObj<typeof meta>

/** A text field renders a labelled textbox. */
export const Text: Story = {
  args: { field: { key: 'default_tag_line', label: 'Tagline', control: 'text', section: 's' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText('Tagline')
    await userEvent.type(input, 'Hello')
    expect(input).toHaveValue('Hello')
  },
}

/** `required` is conveyed to assistive tech, not just styled. */
export const Required: Story = {
  args: {
    field: { key: 'name', label: 'Company Name', control: 'text', section: 's', required: true },
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText(/Company Name/)).toBeRequired()
  },
}

/** `disabled` fields render but cannot be edited — legacy Company Name. */
export const Disabled: Story = {
  args: {
    field: { key: 'name', label: 'Company Name', control: 'text', section: 's', disabled: true },
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Company Name')).toBeDisabled()
  },
}

/** Help text is associated with the control, not just placed near it. */
export const WithHelp: Story = {
  args: {
    field: {
      key: 'alert_message',
      label: 'Alert Message',
      control: 'textarea',
      section: 's',
      help: 'Shown at the top of this profile as an alert.',
    },
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Alert Message')).toHaveAccessibleDescription(
      'Shown at the top of this profile as an alert.',
    )
  },
}

/** Email maps to a typed input so mobile keyboards and browser validation help. */
export const Email: Story = {
  args: { field: { key: 'email', label: 'Email', control: 'email', section: 's' } },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Email')).toHaveAttribute('type', 'email')
  },
}

/** Url maps to a typed input, same reasoning as email. */
export const Url: Story = {
  args: { field: { key: 'website', label: 'Website', control: 'url', section: 's' } },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Website')).toHaveAttribute('type', 'url')
  },
}

/**
 * A number field takes a count: a number box from 0 in whole steps, with a number keyboard on a
 * phone. The value stays the text that was typed (the save that sends it makes it a number).
 */
export const NumberControl: Story = {
  name: 'Number',
  args: { field: { key: 'count', label: 'Amount of Rooms', control: 'number', section: 's' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText('Amount of Rooms')
    expect(input).toHaveAttribute('type', 'number')
    expect(input).toHaveAttribute('min', '0')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    await userEvent.type(input, '42')
    expect(input).toHaveValue(42)
  },
}

/** A select field renders the Combobox trigger and commits the chosen option's value. */
export const Select: Story = {
  args: {
    field: {
      key: 'country',
      label: 'Country',
      control: 'select',
      section: 's',
      options: [
        { value: 'ca', label: 'Canada' },
        { value: 'us', label: 'United States' },
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByLabelText('Country')
    await userEvent.click(trigger)

    const screen = within(document.body)
    await userEvent.click(await screen.findByText('United States'))

    expect(trigger).toHaveTextContent('United States')
  },
}

/** A multiselect field round-trips an array value through the Combobox. */
export const MultiSelect: Story = {
  args: {
    field: {
      key: 'destinations',
      label: 'Destinations',
      control: 'multiselect',
      section: 's',
      options: [
        { value: 'it', label: 'Italy' },
        { value: 'hr', label: 'Croatia' },
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByLabelText('Destinations')
    await userEvent.click(trigger)

    const screen = within(document.body)
    await userEvent.click(await screen.findByText('Italy'))
    await userEvent.click(screen.getByText('Croatia'))

    expect(trigger).toHaveTextContent('2 selected')
    expect(canvas.getByText('Italy')).toBeVisible()
    expect(canvas.getByText('Croatia')).toBeVisible()
  },
}

/** A tags field renders the TagInput. */
export const Tags: Story = {
  args: { field: { key: 'skills', label: 'Skills', control: 'tags', section: 's' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText('Skills')
    await userEvent.type(input, 'luxury{Enter}')
    expect(canvas.getByText('luxury')).toBeVisible()
  },
}

/**
 * An image field is the image: click it to change it. With no media context supplied —
 * which is this harness — the panel offers the URL path and says upload is unavailable,
 * rather than showing a dropzone that could not work.
 */
export const Image: Story = {
  args: {
    field: {
      key: 'banner_picture',
      label: 'Banner',
      control: 'image',
      section: 's',
      imageShape: 'banner',
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByLabelText('Banner — add an image')
    expect(trigger).toBeVisible()

    await userEvent.click(trigger)
    const panel = within(document.body)
    // The popover's enter animation starts at opacity 0, so it is present before it is
    // visible — assert through waitFor rather than racing the first frame.
    await waitFor(() => expect(panel.getByText('Or paste an image URL')).toBeVisible())
    expect(panel.getByText(/File upload is not available/)).toBeVisible()
  },
}

/** Rich text edits in the rich-text editor (`Forms/RichTextEditor`), loaded on its own. */
export const RichText: Story = {
  args: { field: { key: 'about', label: 'Description', control: 'richtext', section: 's' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const editor = await canvas.findByRole('textbox', { name: 'Description' })
    await userEvent.click(editor)
    await userEvent.keyboard('Hello')
    await waitFor(() => expect(editor).toHaveTextContent('Hello'))
    expect(canvas.getByRole('toolbar')).toBeVisible()
  },
}

/** A video field renders the paste box; a pasted link becomes a card in its stored form. */
export const VideoUrls: Story = {
  args: {
    field: { key: 'media_videos', label: 'Videos', control: 'videoUrls', section: 's' },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const box = canvas.getByLabelText('Videos')
    await userEvent.type(box, 'vimeo.com/76979871{Enter}')
    expect(canvas.getByText('vimeo.com/76979871')).toBeVisible()
    expect(box).toHaveValue('')
  },
}

/** A date field renders the picker trigger, not a free-text box. */
export const DateControl: Story = {
  args: {
    field: {
      key: 'airline_travel_start',
      label: 'Travel Start',
      control: 'date',
      section: 's',
    },
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByLabelText('Travel Start')).toHaveTextContent('Pick a date')
  },
}

/**
 * A control blocked on the server renders the real dropzone, inert, and says what it is
 * waiting on — rather than an unexplained dashed box.
 */
export const PendingControl: Story = {
  args: {
    field: { key: 'media_images', label: 'Image Library', control: 'imageGrid', section: 's' },
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('Image Library')).toBeVisible()
    expect(canvas.getByText(/switches on once the server can store a set of images/)).toBeVisible()
    expect(canvas.getByRole('button', { name: /Drag & drop/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  },
}
