/**
 * Presentation helpers that know nothing about the portal's data: is a text or rich-text value
 * really there, a `tel:` address, a list without its blanks, a name's initials.
 *
 * Shared components (`ContactLink`, `RichText`, `ProfileMenu`) import from here. These are
 * formatting helpers only; anything that decides, derives or gates belongs on the server.
 */

/** True when an optional text field actually carries a value. */
export function hasText(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

/** `tel:` href: digits only, plus RFC 3966 `;ext=` when an extension is present. */
export function telHref(phone: string, extension?: string | null): string {
  const digits = phone.replace(/[^+\d]/g, '')
  if (hasText(extension)) {
    const ext = extension.replace(/[^\d]/g, '')
    if (ext) return `tel:${digits};ext=${ext}`
  }
  return `tel:${digits}`
}

/**
 * True when a rich-text field has actual content.
 *
 * An editor can leave empty markup such as `<ul><li></li></ul>` behind when a field is
 * cleared. Any markup that renders no text counts as empty.
 */
export function hasRichText(html: string | null | undefined): html is string {
  if (!html) return false
  return (
    html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .trim().length > 0
  )
}

/** True when a nullable list field came back with entries. */
export function hasItems<T>(value: T[] | null | undefined): value is T[] {
  return Array.isArray(value) && value.length > 0
}

/** Non-empty strings from a nullable list field, trimmed. */
export function items(value: (string | null)[] | null | undefined): string[] {
  return (value ?? []).map((entry) => entry?.trim() ?? '').filter((entry) => entry.length > 0)
}

/** Initials fallback for a name with no picture: the first letters of its first two words. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}
