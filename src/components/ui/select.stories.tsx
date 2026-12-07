import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Label } from './label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './select'

/**
 * Picks one value from a short, fixed list. For a long or searchable list, use `Combobox`.
 * Built from parts: `SelectTrigger` (with `SelectValue`) opens `SelectContent`, which holds the
 * `SelectItem`s, optionally grouped with `SelectGroup` and `SelectLabel`.
 */
const meta = {
  title: 'Form Controls/Select',
  component: Select,
  subcomponents: {
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
    SelectGroup,
    SelectLabel,
    SelectSeparator,
    SelectScrollUpButton,
    SelectScrollDownButton,
  },
  parameters: {
    docs: {
      description: {
        component: `Picks one value from a short, fixed list, built on the Radix select. It is made of parts: \`SelectTrigger\` (with \`SelectValue\`) opens \`SelectContent\`, which holds the \`SelectItem\`s.

**Use it for** a handful of known options with no need to search, as on the admin companies list.

**Don't use it for** a long or searchable list, or for several values (use \`Combobox\`); for two or three options that should stay visible, use \`RadioGroup\`.

The list opens under the trigger, at the trigger's width, like \`Combobox\`.

**Accessibility** Give \`SelectTrigger\` an \`id\` and point a \`Label\` at it with \`htmlFor\`. Radix handles the keyboard: the arrow keys move through the options, typing jumps to a match, and Escape closes the list and returns focus to the trigger. \`aria-invalid\` on \`SelectTrigger\` draws the error border. A disabled select keeps its selection.`,
      },
    },
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

function Countries({ id, invalid = false }: { id: string; invalid?: boolean }) {
  return (
    <>
      <SelectTrigger id={id} className="w-72" aria-invalid={invalid}>
        <SelectValue placeholder="Select a country" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="ca">Canada</SelectItem>
        <SelectItem value="us">United States</SelectItem>
      </SelectContent>
    </>
  )
}

export const Default: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="country-default">Country</Label>
      <Select {...args}>
        <Countries id="country-default" />
      </Select>
    </div>
  ),
}

/** Options in labelled groups, split by a separator. */
export const Grouped: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="region">Region</Label>
      <Select {...args}>
        <SelectTrigger id="region" className="w-72">
          <SelectValue placeholder="Select a region" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Canada</SelectLabel>
            <SelectItem value="on">Ontario</SelectItem>
            <SelectItem value="qc">Quebec</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>United States</SelectLabel>
            <SelectItem value="fl">Florida</SelectItem>
            <SelectItem value="ny">New York</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  ),
}

export const Invalid: Story = {
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="country-invalid">Country</Label>
      <Select {...args}>
        <Countries id="country-invalid" invalid />
      </Select>
    </div>
  ),
}

/** A disabled select keeps its selection. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'ca' },
  render: (args) => (
    <div className="space-y-2">
      <Label htmlFor="country-disabled">Country</Label>
      <Select {...args}>
        <Countries id="country-disabled" />
      </Select>
    </div>
  ),
}
