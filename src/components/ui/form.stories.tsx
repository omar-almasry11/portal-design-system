import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useForm } from 'react-hook-form'
import { expect, fn, waitFor } from 'storybook/test'

import { Button } from './button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form'
import { Input } from './input'
import { Textarea } from './textarea'

const onSubmit = fn()

type AgencyValues = { name: string; email: string; about: string }

function AgencyForm({
  defaultValues,
  disabled = false,
}: {
  defaultValues?: Partial<AgencyValues>
  disabled?: boolean
}) {
  const form = useForm<AgencyValues>({
    defaultValues: { name: '', email: '', about: '', ...defaultValues },
    disabled,
  })
  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => onSubmit(values))}
        className="grid w-96 gap-6"
      >
        <FormField
          control={form.control}
          name="name"
          rules={{ required: 'Enter the agency name.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Agency name</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="organization" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          rules={{
            required: 'Enter an email address.',
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: 'Enter an email address like name@example.com.',
            },
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contact email</FormLabel>
              <FormControl>
                <Input {...field} type="email" autoComplete="email" />
              </FormControl>
              <FormDescription>Partners use this address to reach your agency.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="about"
          render={({ field }) => (
            <FormItem>
              <FormLabel>About the agency</FormLabel>
              <FormControl>
                <Textarea {...field} rows={3} />
              </FormControl>
              <FormDescription>Shown on your profile in the member directory.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={disabled} className="justify-self-start">
          Save profile
        </Button>
      </form>
    </Form>
  )
}

const meta = {
  title: 'Form Controls/Form',
  component: Form,
  subcomponents: { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `
The react-hook-form wiring for a hand-built field. \`Form\` shares the form state, and \`FormField\`, \`FormItem\`, \`FormLabel\`, \`FormControl\`, \`FormDescription\` and \`FormMessage\` tie one control to its label, hint and error. \`FieldRenderer\` and \`AddressFields\` are built on it.

**Use it for** a field inside a react-hook-form form that needs its own layout or control, with the label and error wired for you.

**Don't use it for** a whole profile or agency form (use \`EntityForm\`, which draws its fields from configuration), or for a control outside a form (use \`Label\` with the control).

**Accessibility** \`FormLabel\` points at the control's id. \`FormControl\` sets \`aria-describedby\` to the description, adds the message when there is an error, and sets \`aria-invalid\`. \`FormMessage\` shows an icon beside the text, so an error does not rely on colour alone.
`,
      },
    },
  },
  tags: ['autodocs'],
  beforeEach: () => onSubmit.mockClear(),
} satisfies Meta<typeof Form>

export default meta
type Story = StoryObj<typeof Form>

/** Each field with its label and, where it helps, a hint. A valid form submits its values. */
export const Default: Story = {
  render: () => <AgencyForm />,
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByLabelText('Contact email')
    await expect(email).toHaveAccessibleDescription(
      'Partners use this address to reach your agency.',
    )

    await userEvent.type(canvas.getByLabelText('Agency name'), 'Northwind Travel')
    await userEvent.type(email, 'hello@northwind.example')
    await userEvent.click(canvas.getByRole('button', { name: 'Save profile' }))

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Northwind Travel',
        email: 'hello@northwind.example',
        about: '',
      }),
    )
  },
}

/** A failed check marks the control invalid, colours its label and shows the message under it. */
export const ErrorState: Story = {
  name: 'Error',
  render: () => <AgencyForm defaultValues={{ email: 'northwind' }} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save profile' }))

    const name = canvas.getByLabelText('Agency name')
    await waitFor(() => expect(name).toBeInvalid())
    await expect(name).toHaveAccessibleDescription('Enter the agency name.')
    await expect(canvas.getByLabelText('Contact email')).toHaveAccessibleDescription(
      'Partners use this address to reach your agency. Enter an email address like name@example.com.',
    )
    await expect(canvas.getByLabelText('About the agency')).toBeValid()
    await expect(onSubmit).not.toHaveBeenCalled()
  },
}

/** Saved values, as an agency sees its profile when it comes back to edit it. */
export const Prefilled: Story = {
  render: () => (
    <AgencyForm
      defaultValues={{
        name: 'Northwind Travel',
        email: 'hello@northwind.example',
        about:
          'A family agency planning river cruises, rail journeys and slow travel across Europe for more than twenty years.',
      }}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Agency name')).toHaveValue('Northwind Travel')
  },
}

/** A disabled form: the values stay readable, and nothing can be changed or sent. */
export const Disabled: Story = {
  render: () => (
    <AgencyForm
      disabled
      defaultValues={{ name: 'Northwind Travel', email: 'hello@northwind.example' }}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Agency name')).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Save profile' })).toBeDisabled()
  },
}
