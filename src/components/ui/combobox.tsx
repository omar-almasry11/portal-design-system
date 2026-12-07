'use client'

import { useState, type ReactNode } from 'react'
import { Check } from 'lucide-react'

import { cn } from '@/lib/utils'
import { MorphExpandIcon } from '@/components/ui/morph-expand-icon'
import { Checkbox } from '@/components/ui/checkbox'
import {
  dropdownTriggerInteractionClassName,
  fieldControlClassName,
  selectedOptionClassName,
} from '@/components/ui/control-styles'
import { Tag } from '@/components/ui/tag'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

export type ComboboxOption = { value: string; label: string; disabled?: boolean }

type BaseProps = {
  options: ComboboxOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  searchable?: boolean
  disabled?: boolean
  id?: string
  className?: string
  'aria-describedby'?: string
  /** Set by `FormControl` on a field with an error: drawn as the error border, never as ARIA. */
  'aria-invalid'?: boolean | 'true' | 'false'
  /**
   * The field's name, e.g. "Country".
   *
   * Required for this control to be labelled at all: the trigger is a `<button>`, and a
   * `<label for>` does **not** contribute to a button's accessible name under HTML-AAM.
   * Without it the whole control announces as its own placeholder — "Select…, button".
   */
  'aria-label'?: string
  /**
   * Optional leading adornment for an option, shown in the list, on its selected chip and,
   * for a single choice, in the closed box beside the selected label (a country's flag).
   * Returning `null` for a value is expected and renders nothing — the caller decides which
   * options have one, not this component.
   */
  optionIcon?: (value: string) => ReactNode
}

export type ComboboxProps =
  | (BaseProps & { multiple?: false; value?: string; onChange?: (value: string) => void })
  | (BaseProps & { multiple: true; value?: string[]; onChange?: (value: string[]) => void })

/**
 * Searchable single- or multi-select built on Popover + Command — the reusable
 * form control in place of hand-rolled dropdowns or native selects.
 * (SearchFilterBar has its own filter-tuned variant; this is the form-facing one.)
 */
export function Combobox(props: ComboboxProps) {
  const {
    options,
    placeholder = 'Select…',
    searchPlaceholder = 'Search…',
    emptyText = 'No results.',
    searchable = true,
    disabled,
    id,
    className,
    'aria-describedby': ariaDescribedby,
    'aria-invalid': ariaInvalid,
    'aria-label': ariaLabel,
    optionIcon,
  } = props
  const [open, setOpen] = useState(false)

  const selected = props.multiple ? (props.value ?? []) : props.value ? [props.value] : []

  const toggle = (v: string) => {
    if (props.multiple) {
      const set = new Set(props.value ?? [])
      set.has(v) ? set.delete(v) : set.add(v)
      props.onChange?.([...set])
    } else {
      props.onChange?.(props.value === v ? '' : v)
      setOpen(false)
    }
  }

  const remove = (v: string) => {
    if (!props.multiple) return
    props.onChange?.((props.value ?? []).filter((item) => item !== v))
  }

  const labelFor = (value: string) => options.find((o) => o.value === value)?.label ?? value

  const triggerLabel = (() => {
    if (selected.length === 0) return placeholder
    if (props.multiple) {
      if (selected.length === 1) return options.find((o) => o.value === selected[0])?.label
      return `${selected.length} selected`
    }
    return options.find((o) => o.value === selected[0])?.label ?? placeholder
  })()

  // Only for an option that is in the list: a stored value the list does not know shows as text.
  const only = selected.length === 1 ? selected[0] : undefined
  const selectedIcon =
    only !== undefined && options.some((o) => o.value === only) ? optionIcon?.(only) : null

  return (
    <div className={cn(props.multiple && 'flex flex-col gap-4', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            id={id}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            /*
             * Name and value composed together, not the name alone. `aria-label`
             * overrides the element's contents, so labelling this button "Country"
             * would silence the very thing it displays — the selection. `ImageField`
             * composes the same way; `DateField` was fixed to match.
             */
            aria-label={ariaLabel ? `${ariaLabel}, ${triggerLabel ?? placeholder}` : undefined}
            // `aria-describedby` only: `aria-invalid` is not a supported property of the
            // implicit `button` role, so forwarding it is invalid ARIA. The error text still
            // reaches assistive tech through the description FormControl wires up; only the
            // invalid-state flag is absent. Making it legal would mean `role="combobox"` plus
            // `aria-controls` on this trigger — a design-system change, not a form-field fix.
            aria-describedby={ariaDescribedby}
            data-invalid={ariaInvalid === true || ariaInvalid === 'true' || undefined}
            className={cn(
              'text-copy-14 flex h-9 w-full items-center justify-between gap-2 rounded-md border px-3 outline-none',
              fieldControlClassName,
              dropdownTriggerInteractionClassName,
              selected.length === 0 &&
                'text-foreground-secondary disabled:text-foreground-disabled',
              !props.multiple && className,
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              {!props.multiple && selectedIcon}
              <span className="truncate">{triggerLabel}</span>
            </span>
            <MorphExpandIcon expanded={open} className="opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) min-w-48 p-0" align="start">
          <Command>
            {searchable && <CommandInput placeholder={searchPlaceholder} />}
            <CommandList>
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {options.map((opt) => {
                  const isSelected = selected.includes(opt.value)
                  return (
                    <CommandItem
                      key={opt.value}
                      value={opt.label}
                      disabled={opt.disabled}
                      onSelect={() => toggle(opt.value)}
                      className={cn('cursor-pointer', isSelected && selectedOptionClassName)}
                    >
                      {props.multiple && (
                        <Checkbox checked={isSelected} className="pointer-events-none" />
                      )}
                      {optionIcon?.(opt.value)}
                      <span>{opt.label}</span>
                      {!props.multiple && isSelected && (
                        <Check className="ml-auto size-4 text-current" />
                      )}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {props.multiple && selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((value) => {
            const label = labelFor(value)
            return (
              <Tag
                key={value}
                variant="secondary"
                onRemove={disabled ? undefined : () => remove(value)}
                removeLabel={`Remove ${label}`}
              >
                {optionIcon?.(value)}
                {label}
              </Tag>
            )
          })}
        </div>
      )}
    </div>
  )
}
