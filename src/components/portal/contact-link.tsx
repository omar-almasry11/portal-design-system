import type { ReactNode } from 'react'

import { telHref } from '@/lib/present'

/**
 * An email address, phone number or website shown as a link, the same way on every profile and
 * detail page. `email` opens the mail app, `phone` dials (with the extension when given), and
 * `url` opens in a new tab and shows the address without its `https://`.
 *
 * Pass `label` to show other text, such as a translated "ext." line or "Open agent portal".
 */
export function ContactLink({
  type,
  value,
  extension,
  label,
}: {
  type: 'email' | 'phone' | 'url'
  value: string
  /** A phone extension, dialled after the number. */
  extension?: string | null
  label?: ReactNode
}) {
  const href =
    type === 'email' ? `mailto:${value}` : type === 'phone' ? telHref(value, extension) : value
  const text = label ?? (type === 'url' ? value.replace(/^https?:\/\//, '') : value)

  return (
    <a
      className="text-link link-text hover:text-foreground"
      href={href}
      {...(type === 'url' ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {text}
    </a>
  )
}
