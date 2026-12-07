import type { IconNode } from '@/lib/icons/lucide-icon-data'

import type { FormFieldDef, FormSectionDef, RailSectionState } from './types'

/**
 * Bucket a flat field list by the section each field declares.
 *
 * The `field.section === section.id` predicate lives here and nowhere else: it is
 * needed both to derive the rail's state and to render each section's body, and two
 * copies that must agree is exactly the drift this registry exists to prevent.
 */
export function groupFieldsBySection<TSection extends string>(
  fields: FormFieldDef<TSection>[],
): Map<TSection, FormFieldDef<TSection>[]> {
  const grouped = new Map<TSection, FormFieldDef<TSection>[]>()
  for (const field of fields) {
    const bucket = grouped.get(field.section)
    if (bucket) bucket.push(field)
    else grouped.set(field.section, [field])
  }
  return grouped
}

/**
 * Derive `FormSectionRail`'s per-section state from the form's current values and errors.
 *
 * Extracted from `EntityForm` for the same reason `pickActiveId` is extracted from
 * `useActiveSection`: it is the only real logic in the component, and inline it can
 * only be exercised through a rendered form. The rail's own stories pass `state` in as
 * a prop, so they test rendering and never derivation.
 *
 * `errorKeys` is a plain string list rather than react-hook-form's `FieldErrors` object
 * so this module stays free of react-hook-form — the caller passes
 * `Object.keys(form.formState.errors)`.
 *
 * An error wins over a value. "Filled" is presence only, never a completeness score.
 * A non-empty array counts as filled; an empty one does not.
 *
 * `erroredSectionIds` adds the sections the error summary placed an error in, for a field a
 * custom section body draws (the address), which `fields` does not list.
 */
export function deriveRailSections<TSection extends string>(
  sections: FormSectionDef<TSection>[],
  fields: FormFieldDef<TSection>[],
  values: Record<string, unknown>,
  errorKeys: string[],
  iconById: Partial<Record<TSection, IconNode>> = {},
  erroredSectionIds: ReadonlySet<string> = new Set(),
): { id: TSection; title: string; state: RailSectionState; icon?: IconNode }[] {
  const errored = new Set(errorKeys)
  const grouped = groupFieldsBySection(fields)

  return sections.map((section) => {
    const sectionFields = grouped.get(section.id) ?? []
    // A repeatable section's items live under its own id (`testimonials`): it is filled when the
    // list has an item, and in error when anything under that key is.
    const items = section.kind === 'repeatable' ? values[section.id] : undefined
    const hasError =
      erroredSectionIds.has(section.id) ||
      (section.kind === 'repeatable' && errored.has(section.id)) ||
      sectionFields.some((field) => errored.has(field.key))
    const hasValue =
      (Array.isArray(items) && items.length > 0) ||
      sectionFields.some((field) => {
        const value = values[field.key]
        return Array.isArray(value) ? value.length > 0 : Boolean(value)
      })
    const state: RailSectionState = hasError ? 'error' : hasValue ? 'filled' : 'empty'
    return { id: section.id, title: section.title, state, icon: iconById[section.id] }
  })
}
