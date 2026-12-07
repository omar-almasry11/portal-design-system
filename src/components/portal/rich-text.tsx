import { hasRichText } from '@/lib/present'
import { sanitizeRichText } from '@/lib/rich-text/allowlist'
import { cn } from '@/lib/utils'

/**
 * Renders a rich-text field stored by the server: a partner's `about`, `selling_points`,
 * `alert_message`, `payment_details`, `itinerary_booking_class` or `exclusive_amenities`, a Latest
 * Update's `body`, or a person's `about` or Testimonial `content`.
 *
 * These arrive as HTML fragments by design: the server cleans every one of them on every write,
 * against a fixed allowlist of `p, ul, ol, li, strong, em, b, i, a, br, h2, h3, h4, h5, h6` (a
 * Testimonial keeps no tag at all). A field passed here that is not sanitised on the server is a
 * stored XSS: add it to that server-side list first. It is cleaned again here against the same
 * allowlist (`lib/rich-text/allowlist.ts`) before it is rendered, so a field missed on the
 * server still cannot put a script, a style or an event handler on the page. This is the one place
 * `dangerouslySetInnerHTML` is correct, and it is not a general-purpose HTML escape hatch. CMS
 * content still goes through the typed block registry.
 *
 * Renders nothing when the field carries no text — including the
 * `<ul><li></li></ul>` empty-list sentinel — so callers can drop the whole section.
 */
export function RichText({
  html,
  className,
}: {
  html: string | null | undefined
  className?: string
}) {
  if (!hasRichText(html)) return null

  return (
    <div
      className={cn('prose text-copy-16 max-w-[70ch]', className)}
      dangerouslySetInnerHTML={{ __html: sanitizeRichText(html ?? '') }}
    />
  )
}
