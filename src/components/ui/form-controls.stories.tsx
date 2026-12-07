import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useLayoutEffect, useState } from 'react'
import { AlertCircle, CheckCircle, Star } from 'lucide-react'

import { Input } from './input'
import { Textarea } from './textarea'
import { Label } from './label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'
import { Checkbox } from './checkbox'
import { RadioGroup, RadioGroupItem } from './radio-group'
import { Switch } from './switch'
import { Slider } from './slider'
import { Toggle } from './toggle'
import { Combobox } from './combobox'
import { Button } from './button'
import { Tag } from './tag'

function FormControls() {
  const [country, setCountry] = useState('')
  return (
    <div className="bg-surface-raised text-foreground max-w-content rounded-xl p-6 md:p-8">
      <h1 className="text-foreground text-heading-32">Form states</h1>
      <p className="text-foreground-secondary max-w-reading mt-2 mb-8">
        Hover, press and tab through these controls. Focus uses a distinct ring; invalid fields keep
        their error border while focused. Disabled fields retain their value and selection.
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        {(['Default', 'Invalid', 'Disabled'] as const).map((state) => {
          const id = state.toLowerCase()
          const disabled = state === 'Disabled'
          const invalid = state === 'Invalid'
          return (
            <section key={state} className="space-y-5">
              <h2 className="text-foreground text-heading-24">{state}</h2>
              <div className="space-y-2">
                <Label htmlFor={`${id}-name`}>Agency name</Label>
                <Input
                  id={`${id}-name`}
                  defaultValue={disabled ? 'Northwind Travel' : undefined}
                  placeholder="Enter agency name"
                  disabled={disabled}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? 'name-error' : undefined}
                />
                {invalid && (
                  <p id="name-error" className="text-destructive-strong text-copy-14 flex gap-2">
                    <AlertCircle aria-hidden className="size-4 shrink-0" />
                    Enter an agency name.
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-notes`}>Notes</Label>
                <Textarea
                  id={`${id}-notes`}
                  placeholder="Add notes"
                  disabled={disabled}
                  aria-invalid={invalid}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-select`}>Country</Label>
                <Select disabled={disabled} defaultValue={disabled ? 'ca' : undefined}>
                  <SelectTrigger id={`${id}-select`} aria-invalid={invalid}>
                    <SelectValue placeholder="Select a country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ca">Canada</SelectItem>
                    <SelectItem value="us">United States</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3">
                <Checkbox
                  id={`${id}-checkbox`}
                  defaultChecked
                  disabled={disabled}
                  aria-invalid={invalid}
                />
                <Label htmlFor={`${id}-checkbox`}>Include in directory</Label>
              </div>
              <RadioGroup
                defaultValue="email"
                disabled={disabled}
                aria-label={`${state} contact method`}
              >
                {['email', 'phone'].map((value) => (
                  <div key={value} className="flex items-center gap-3">
                    <RadioGroupItem id={`${id}-${value}`} value={value} aria-invalid={invalid} />
                    <Label htmlFor={`${id}-${value}`} className="capitalize">
                      {value}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              <div className="flex items-center gap-3">
                <Switch id={`${id}-switch`} defaultChecked disabled={disabled} />
                <Label htmlFor={`${id}-switch`}>Notifications</Label>
              </div>
            </section>
          )
        })}
      </div>
      <section className="border-border mt-8 space-y-5 border-t pt-6">
        <h2 className="text-foreground text-heading-24">Selection and emphasis</h2>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Combobox
            aria-label="Search countries"
            options={[
              { value: 'ca', label: 'Canada' },
              { value: 'us', label: 'United States' },
            ]}
            value={country}
            onChange={setCountry}
          />
          <Slider aria-label="Result count" defaultValue={[30]} />
        </div>
        <Toggle aria-label="Feature this item" variant="outline">
          <Star aria-hidden />
          Featured
        </Toggle>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="destructive">Delete draft</Button>
          {(['success', 'destructive', 'promo'] as const).map((variant) => (
            <Tag key={variant} asChild variant={variant}>
              <a href="#status-messages" className="no-underline">
                {variant === 'success'
                  ? 'Published'
                  : variant === 'destructive'
                    ? 'Needs attention'
                    : 'Featured partner'}
              </a>
            </Tag>
          ))}
        </div>
        <div id="status-messages" className="grid gap-4 md:grid-cols-2">
          <p className="border-success-border bg-success-surface text-success-strong flex gap-3 rounded-md border p-4">
            <CheckCircle aria-hidden className="size-5 shrink-0" />
            Your changes have been saved.
          </p>
          <p className="border-destructive-border bg-destructive-surface text-destructive-strong flex gap-3 rounded-md border p-4">
            <AlertCircle aria-hidden className="size-5 shrink-0" />
            Review the highlighted fields.
          </p>
        </div>
      </section>
    </div>
  )
}

/**
 * Every form control side by side in its default, invalid and disabled states, to review them as
 * a set. Each control also has its own page under Form Controls (and Toggle under Action).
 */
const meta = {
  title: 'Patterns/Form controls',
  component: FormControls,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FormControls>

export default meta
type Story = StoryObj<typeof meta>

export const Light: Story = {}

function DarkFormControls() {
  // Radix menus portal to body, so the preview theme must include those surfaces too.
  useLayoutEffect(() => {
    const root = document.documentElement
    const wasDark = root.classList.contains('dark')
    root.classList.add('dark')
    return () => {
      if (!wasDark) root.classList.remove('dark')
    }
  }, [])
  return (
    <div className="dark">
      <FormControls />
    </div>
  )
}

export const Dark: Story = { render: () => <DarkFormControls /> }
