import sanitizeHtml from 'sanitize-html'

/**
 * What a rich-text field may hold. The server enforces the same allowlist on every save.
 *
 * Meaning, never looks: paragraphs, bold and italic, headings (levels 2 to 6), lists, line
 * breaks and links. No attribute but a link's address survives, so stored text can never set a colour, a
 * font, a size or a class, embed anything, or run code. The page's own styles decide how it looks.
 */
export const RICH_TEXT_TAGS = [
  'a',
  'b',
  'br',
  'em',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'i',
  'li',
  'ol',
  'p',
  'strong',
  'ul',
] as const
export const RICH_TEXT_ATTRIBUTES: Record<string, readonly string[]> = { a: ['href'] }
export const RICH_TEXT_URL_SCHEMES = ['http', 'https', 'mailto', 'tel'] as const
export const RICH_TEXT_LINK_REL = 'noopener noreferrer'

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [...RICH_TEXT_TAGS],
  // `rel` only as `transformTags` sets it below, never as sent.
  allowedAttributes: { a: [...(RICH_TEXT_ATTRIBUTES.a ?? []), 'rel'] },
  allowedSchemes: [...RICH_TEXT_URL_SCHEMES],
  allowedSchemesByTag: {},
  allowProtocolRelative: false,
  // A removed element keeps its text; a script or style keeps nothing.
  disallowedTagsMode: 'discard',
  nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript', 'iframe', 'object', 'embed'],
  transformTags: {
    a: (tagName, attribs): sanitizeHtml.Tag => ({
      tagName,
      attribs: attribs.href ? { href: attribs.href, rel: RICH_TEXT_LINK_REL } : {},
    }),
  },
}

/**
 * Rich text cleaned against the allowlist, for rendering. The server has already cleaned every
 * stored value with the same list; this is the second check, so a field the server missed still
 * can never put a script, a style or an event handler on a page.
 */
export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, OPTIONS)
}
