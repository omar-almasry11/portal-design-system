import { toProfileLink, type SocialLinkCode } from './social-links'
import type { FormFieldDef } from './types'

/**
 * The instant checks on phone, email and link fields, so a form can warn when the user leaves a
 * field. The server applies the same rules and decides; these only warn early, and are never
 * stricter than it is, so a value it would take is never blocked here. Every form built on
 * `EntityForm` gets them from the field's `control`, through `FieldRenderer`.
 *
 * Each check returns the code the server answers with for the same problem, or `null`. The message
 * comes from the `Primitives.fieldErrors` catalogue, in English or French, for the code: one set
 * of messages for the instant check and the server's answer.
 */

export type FieldCheckCode = 'invalid_phone' | 'invalid_email' | 'invalid_url' | SocialLinkCode

/**
 * Digits, spaces and `+ ( ) - .` only, with 7 to 15 digits. The server uses the same pattern.
 */
export const PHONE_PATTERN = String.raw`^(?=(?:\D*\d){7,15}\D*$)[0-9 +().\-]+$`
const PHONE = new RegExp(PHONE_PATTERN)

export function checkPhone(value: string): FieldCheckCode | null {
  const text = value.trim()
  return text === '' || PHONE.test(text) ? null : 'invalid_phone'
}

/** Looser than the server's email check on purpose: it only catches the obvious (no @, a space). */
export function checkEmail(value: string): FieldCheckCode | null {
  const text = value.trim()
  return text === '' || /^[^\s@]+@[^\s@]+$/.test(text) ? null : 'invalid_email'
}

/** A scheme other than http(s): the server refuses these instead of adding https:// to them. */
const OTHER_SCHEME =
  /^(?:[a-z][a-z0-9+.-]*:\/\/|(?:javascript|data|vbscript|mailto|tel|file|blob):)/i

/**
 * A web link, with or without `https://`: the server adds the scheme when it is missing
 * ("agency.com" is fine). Refused: a space, another scheme (`ftp://`, `javascript:`), or a
 * host with no dot (other than `localhost` or an IP address in brackets).
 */
export function checkUrl(value: string): FieldCheckCode | null {
  const text = value.trim()
  if (text === '') return null
  if (/\s/.test(text)) return 'invalid_url'
  const hasHttp = /^https?:\/\//i.test(text)
  if (!hasHttp && OTHER_SCHEME.test(text)) return 'invalid_url'
  try {
    const { hostname } = new URL(hasHttp ? text : `https://${text}`)
    const ok = hostname.includes('.') || hostname === 'localhost' || hostname.startsWith('[')
    return ok ? null : 'invalid_url'
  } catch {
    return 'invalid_url'
  }
}

/**
 * The check a field gets from its control, or none. A social field is checked for its own platform
 * (`social-links.ts`): a handle or a link to that site, never another site.
 */
export function checkFor(
  field: Pick<FormFieldDef, 'control' | 'socialPlatform' | 'linkedinKind'>,
): ((value: string) => FieldCheckCode | null) | undefined {
  switch (field.control) {
    case 'social': {
      const platform = field.socialPlatform
      if (!platform) return undefined
      return (value) => {
        const result = toProfileLink(platform, value, field.linkedinKind)
        return result.ok ? null : result.code
      }
    }
    case 'phone':
      return checkPhone
    case 'email':
      return checkEmail
    case 'url':
      return checkUrl
    default:
      return undefined
  }
}
