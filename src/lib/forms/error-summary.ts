/**
 * The error summary of an edit form: which fields have an error, grouped by the card they sit in,
 * so the summary can link to the card and to the field, and each card can say how many of its
 * fields need attention.
 *
 * The form's errors name a path (`first_name`, `testimonials.1.writer`); the page says where that
 * path is drawn. Every `FormItem` carries `data-field-path` (its field's name), and a custom
 * control that draws its own error (the banner picker, a repeatable list's message) carries one
 * too, so any control inside an `EntityForm` is found the same way without a second list of
 * fields to keep in step. The card is the `<section id>` around it (`SectionCard`).
 */

/** One error of the form, by path. */
export type FlatFieldError = { path: string; message: string }

export type ErrorSummaryItem = {
  path: string
  message: string
  /** The field's visible label, when the error belongs to a labelled field. */
  label?: string
  /** The id of the control to link to, when it has one. */
  controlId?: string
}

export type ErrorSummaryGroup = {
  sectionId: string
  sectionTitle: string
  items: ErrorSummaryItem[]
}

export type ResolvedErrorSummary = {
  groups: ErrorSummaryGroup[]
  /** Errors whose path is drawn nowhere on the page: listed in the summary as text. */
  unplaced: FlatFieldError[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/**
 * react-hook-form's nested `errors` object as a flat list of paths, in the order the object holds
 * them. A leaf is an error (it has a `type`); `ref` is the control react-hook-form keeps there.
 */
export function flattenFieldErrors(errors: unknown, prefix = ''): FlatFieldError[] {
  if (!isRecord(errors)) return []
  const flat: FlatFieldError[] = []
  for (const [key, node] of Object.entries(errors)) {
    if (key === 'ref' || !isRecord(node)) continue
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof node.type === 'string') {
      flat.push({ path, message: typeof node.message === 'string' ? node.message : '' })
    } else {
      flat.push(...flattenFieldErrors(node, path))
    }
  }
  return flat
}

/** Every element that draws a field, by its path; the first one wins. */
function fieldElements(root: ParentNode): Map<string, HTMLElement> {
  const byPath = new Map<string, HTMLElement>()
  for (const element of root.querySelectorAll<HTMLElement>('[data-field-path]')) {
    const path = element.dataset.fieldPath
    if (path && !byPath.has(path)) byPath.set(path, element)
  }
  return byPath
}

function cards(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('section[id]'))
}

/** Where a path is drawn: its own element, the list a `.root` error belongs to, or nothing. */
function elementFor(byPath: Map<string, HTMLElement>, path: string): HTMLElement | undefined {
  return byPath.get(path) ?? (path.endsWith('.root') ? byPath.get(path.slice(0, -5)) : undefined)
}

/** A label's text without the required marker. */
function labelText(element: HTMLElement): string | undefined {
  const label = element.querySelector<HTMLElement>('[data-slot="form-label"]')
  if (!label) return undefined
  const copy = label.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[data-slot="required-marker"]').forEach((marker) => marker.remove())
  return copy.textContent?.trim() || undefined
}

function cardTitle(card: HTMLElement): string {
  const headingId = card.getAttribute('aria-labelledby')
  const heading = headingId
    ? card.ownerDocument.getElementById(headingId)
    : card.querySelector('h2, h3')
  return heading?.textContent?.trim() || card.id
}

const byDocumentOrder = (a: Node, b: Node) =>
  a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1

/**
 * Place each error on the page: its card, its field's label and the control to link to. Cards and
 * the fields in them come in page order. An error drawn in no card, whose first path segment is
 * not a card's id either, is left `unplaced`.
 */
export function resolveErrorSummary(
  root: ParentNode,
  errors: FlatFieldError[],
): ResolvedErrorSummary {
  const byPath = fieldElements(root)
  const sections = cards(root)
  const placed = new Map<HTMLElement, { element: HTMLElement; item: ErrorSummaryItem }[]>()
  const unplaced: FlatFieldError[] = []

  for (const error of errors) {
    const element = elementFor(byPath, error.path)
    const firstSegment = error.path.split('.')[0]
    const card =
      element?.closest<HTMLElement>('section[id]') ??
      sections.find((section) => section.id === firstSegment)
    if (!card) {
      unplaced.push(error)
      continue
    }
    const control =
      element?.querySelector<HTMLElement>('[data-field-focus][id]') ??
      element?.querySelector<HTMLElement>('[data-slot="form-control"][id]') ??
      element?.querySelector<HTMLElement>(`:is(${FOCUSABLE})[id]`)
    const item: ErrorSummaryItem = {
      path: error.path,
      message: error.message,
      label: element ? labelText(element) : undefined,
      controlId: control?.id || undefined,
    }
    const list = placed.get(card) ?? []
    list.push({ element: element ?? card, item })
    placed.set(card, list)
  }

  const groups = [...placed.entries()]
    .sort(([a], [b]) => byDocumentOrder(a, b))
    .map(([card, entries]) => ({
      sectionId: card.id,
      sectionTitle: cardTitle(card),
      items: entries
        .sort((a, b) => byDocumentOrder(a.element, b.element))
        .map((entry) => entry.item),
    }))

  return { groups, unplaced }
}

const FOCUSABLE =
  'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Take the user to a field: scroll it into view (its `scroll-margin` keeps it clear of the sticky
 * bar) and put focus in it, so they can type straight away. A path drawn nowhere scrolls to the
 * card its first segment names. Returns whether anything was found.
 */
export function goToField(root: ParentNode, path: string, smooth = true): boolean {
  const element =
    elementFor(fieldElements(root), path) ??
    cards(root).find((section) => section.id === path.split('.')[0])
  if (!element) return false

  element.scrollIntoView?.({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  const control = element.querySelector<HTMLElement>('[data-slot="form-control"]')
  // A control whose typing area is not its first focusable element (the rich-text editor, behind
  // its toolbar) marks that area `data-field-focus`.
  const target =
    element.querySelector<HTMLElement>('[data-field-focus]') ??
    (control?.matches(FOCUSABLE)
      ? control
      : (control?.querySelector<HTMLElement>(FOCUSABLE) ??
        element.querySelector<HTMLElement>(FOCUSABLE)))
  target?.focus({ preventScroll: true })
  return true
}

/**
 * The fallback for an error the page could not place: a form field from the form's own setup
 * (its card and label), or a path whose first segment is a card's id (a repeatable list). Errors
 * neither the page nor the setup can place stay `unplaced`. Cards come in the setup's order.
 */
export function placeByFormConfig(
  placed: ResolvedErrorSummary,
  sections: { id: string; title: string }[],
  fields: { key: string; label: string; section: string }[],
): ResolvedErrorSummary {
  const fieldByKey = new Map(fields.map((field) => [field.key, field]))
  const sectionById = new Map(sections.map((section) => [section.id, section]))
  const groups = placed.groups.map((group) => ({ ...group, items: [...group.items] }))
  const unplaced: FlatFieldError[] = []

  for (const error of placed.unplaced) {
    const field = fieldByKey.get(error.path)
    const section = sectionById.get(field?.section ?? error.path.split('.')[0] ?? '')
    if (!section) {
      unplaced.push(error)
      continue
    }
    let group = groups.find((candidate) => candidate.sectionId === section.id)
    if (!group) {
      group = { sectionId: section.id, sectionTitle: section.title, items: [] }
      groups.push(group)
    }
    group.items.push({ path: error.path, message: error.message, label: field?.label })
  }

  const order = new Map(sections.map((section, index) => [section.id, index]))
  const rank = (id: string) => order.get(id) ?? Number.MAX_SAFE_INTEGER
  groups.sort((a, b) => rank(a.sectionId) - rank(b.sectionId))
  return { groups, unplaced }
}
