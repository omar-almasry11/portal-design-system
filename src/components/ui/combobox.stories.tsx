import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'

import { CountryFlag } from '@/components/portal/country-flag'

import { Combobox, type ComboboxOption } from './combobox'

const countries: ComboboxOption[] = [
  { value: 'ca', label: 'Canada' },
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
  { value: 'au', label: 'Australia' },
  { value: 'fr', label: 'France' },
]

function SingleDemo() {
  const [value, setValue] = useState('')
  return (
    <div className="w-64">
      <Combobox
        options={countries}
        value={value}
        onChange={setValue}
        placeholder="Select country…"
      />
    </div>
  )
}

function MultiDemo() {
  const [value, setValue] = useState<string[]>(['ca'])
  return (
    <div className="w-64">
      <Combobox
        multiple
        options={countries}
        value={value}
        onChange={setValue}
        placeholder="Select countries…"
      />
    </div>
  )
}

function WithIconsDemo() {
  const [value, setValue] = useState('ca')
  return (
    <div className="w-64">
      <Combobox
        options={countries}
        value={value}
        onChange={setValue}
        placeholder="Select country…"
        aria-label="Country"
        optionIcon={(code) => <CountryFlag code={code.toUpperCase()} />}
      />
    </div>
  )
}

const meta = {
  title: 'Form Controls/Combobox',
  component: Combobox,
  parameters: {
    docs: {
      description: {
        component: `A searchable list for choosing one value or several, built on \`Popover\` and \`Command\`. \`FieldRenderer\` draws it for \`select\` and \`multiselect\` fields.

**Use it for** a long list (countries, states, partners), or several values, which show as removable tags under the box.

**Don't use it for** a short fixed list (use \`Select\`), free text tags (use \`TagInput\`) or page filters (\`SearchFilterBar\` has its own).

**Accessibility** The trigger is a button with \`aria-haspopup="listbox"\` and \`aria-expanded\`. A \`Label\` does not name a button, so always pass \`aria-label\`; the name then reads as field and value ("Country, Canada"). An error shows as the red border and is read through \`aria-describedby\`; \`aria-invalid\` is not set, because a button does not support it.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Combobox>

export default meta

export const Single: StoryObj = { render: () => <SingleDemo /> }
export const Multiple: StoryObj = { render: () => <MultiDemo /> }

/**
 * With `optionIcon`: each option leads with its icon, and the closed box shows the selected
 * option's icon beside its label (the country forms' flags).
 */
export const WithIcons: StoryObj = {
  render: () => <WithIconsDemo />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Country, Canada' })
    await expect(trigger.querySelector('img')).not.toBeNull()
    await userEvent.click(trigger)
    // The list opens in a portal, outside the canvas.
    await userEvent.click(await within(document.body).findByRole('option', { name: 'France' }))
    const chosen = canvas.getByRole('button', { name: 'Country, France' })
    await expect(chosen.querySelector('img')?.getAttribute('src')).toBe('/flags/fr.svg')
  },
}
