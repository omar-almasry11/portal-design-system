import type { SocialPlatform } from '@/components/icons/social'

/**
 * Social profiles: a handle or a link in, the platform's profile link out. A social field uses it
 * to warn the moment the user leaves it. The server applies the same rule and stores the link;
 * this only warns early.
 *
 * `@yourname`, `instagram.com/yourname` and a full link with tracking on the end are
 * all `https://www.instagram.com/yourname`; a link to another site is
 * `wrong_social_platform`; anything that is no profile is `invalid_social_link`. A bare LinkedIn
 * name is a company page (partners, agencies) or a person's (advisors), as the field says.
 */

export type SocialLinkCode = 'invalid_social_link' | 'wrong_social_platform'
export type LinkedInKind = 'company' | 'in'
export type SocialLinkResult = { ok: true; link: string } | { ok: false; code: SocialLinkCode }

/** How each platform is named in a message: brand names, the same in English and French. */
export const SOCIAL_PLATFORM_NAMES: Record<SocialPlatform, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  x: 'X',
  youtube: 'YouTube',
}

const HOSTS: Record<SocialPlatform, ReadonlySet<string>> = {
  facebook: new Set(['facebook.com', 'fb.com', 'business.facebook.com', 'mobile.facebook.com']),
  instagram: new Set(['instagram.com', 'instagr.am']),
  linkedin: new Set(['linkedin.com']),
  x: new Set(['x.com', 'twitter.com', 'mobile.twitter.com', 'mobile.x.com']),
  youtube: new Set(['youtube.com', 'music.youtube.com', 'youtu.be']),
}

const HANDLES: Record<SocialPlatform, RegExp> = {
  facebook: /^[A-Za-z0-9.-]{5,50}$/,
  instagram: /^[A-Za-z0-9._]{1,30}$/,
  linkedin: /^[A-Za-z0-9\-_%.]{2,100}$/,
  x: /^[A-Za-z0-9_]{1,15}$/,
  youtube: /^[A-Za-z0-9._-]{3,30}$/,
}

const NOT_PROFILES: Record<SocialPlatform, ReadonlySet<string>> = {
  facebook: new Set([
    'sharer',
    'sharer.php',
    'share',
    'login',
    'watch',
    'events',
    'hashtag',
    'photo',
    'photo.php',
    'story.php',
    'permalink.php',
    'home.php',
    'search',
    'marketplace',
    'reel',
    'reels',
    'help',
  ]),
  instagram: new Set(['p', 'reel', 'reels', 'tv', 'stories', 'explore', 'accounts', 'direct']),
  linkedin: new Set([
    'feed',
    'posts',
    'pulse',
    'jobs',
    'login',
    'signup',
    'search',
    'learning',
    'events',
  ]),
  x: new Set([
    'i',
    'home',
    'search',
    'explore',
    'intent',
    'share',
    'hashtag',
    'settings',
    'login',
    'messages',
    'notifications',
    'compose',
    'tos',
    'privacy',
  ]),
  youtube: new Set([
    'watch',
    'shorts',
    'playlist',
    'results',
    'feed',
    'live',
    'embed',
    'redirect',
    'account',
  ]),
}

const LINKEDIN_KINDS = new Set(['in', 'company', 'school', 'showcase', 'pub'])
const YOUTUBE_KINDS = new Set(['channel', 'c', 'user'])
const SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i
const HOST_PREFIXES = ['www.', 'm.', 'mobile.']
/** A value ending in one of these is a website, not a handle ("my.travel" stays a handle). */
const WEBSITE_ENDINGS = /\.(?:com|net|org|ca|co|io|info|biz|us|uk)$/i

const invalid: SocialLinkResult = { ok: false, code: 'invalid_social_link' }
const wrongPlatform: SocialLinkResult = { ok: false, code: 'wrong_social_platform' }

function bareHost(host: string): string {
  let bare = host.toLowerCase().replace(/\.$/, '')
  for (const prefix of ['www.', 'm.']) if (bare.startsWith(prefix)) bare = bare.slice(prefix.length)
  return bare
}

function platformOf(host: string): SocialPlatform | null {
  const bare = bareHost(host)
  for (const [platform, hosts] of Object.entries(HOSTS) as [
    SocialPlatform,
    ReadonlySet<string>,
  ][]) {
    if (hosts.has(bare)) return platform
  }
  return /^[a-z]{2}\.linkedin\.com$/.test(bare) ? 'linkedin' : null
}

function looksLikeLink(text: string): boolean {
  if (SCHEME.test(text) || text.includes('/')) return true
  if (HOST_PREFIXES.some((prefix) => text.toLowerCase().startsWith(prefix))) return true
  const host = text.split(/[?#]/)[0] ?? ''
  if (platformOf(host)) return true
  return !text.startsWith('@') && WEBSITE_ENDINGS.test(host)
}

function handleLink(platform: SocialPlatform, handle: string, linkedinKind: LinkedInKind): string {
  switch (platform) {
    case 'facebook':
      return `https://www.facebook.com/${handle}`
    case 'instagram':
      return `https://www.instagram.com/${handle}`
    case 'linkedin':
      return `https://www.linkedin.com/${linkedinKind}/${handle}`
    case 'x':
      return `https://x.com/${handle}`
    case 'youtube':
      return `https://www.youtube.com/@${handle}`
  }
}

/** Percent-encodes all but letters, digits and `-._~%`: keeps a segment as the browser sent it. */
function quoteSegment(segment: string): string {
  return segment.replace(/[^A-Za-z0-9\-._~%]/g, (char) =>
    Array.from(
      new TextEncoder().encode(char),
      (byte) => `%${byte.toString(16).toUpperCase().padStart(2, '0')}`,
    ).join(''),
  )
}

function fromLink(
  platform: SocialPlatform,
  text: string,
  linkedinKind: LinkedInKind,
): SocialLinkResult {
  let url: URL
  try {
    url = new URL(SCHEME.test(text) ? text : `https://${text}`)
  } catch {
    return invalid
  }
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) return invalid
  if (platformOf(url.hostname) !== platform) return wrongPlatform

  const segments = url.pathname.split('/').filter(Boolean)
  const first = segments[0] ?? ''
  const second = segments[1] ?? ''
  if (!first || NOT_PROFILES[platform].has(first.toLowerCase())) return invalid
  const ok = (segment: string | undefined) => !!segment && HANDLES[platform].test(segment)

  if (platform === 'facebook') {
    if (first.toLowerCase() === 'profile.php') {
      const [id, ...more] = url.searchParams.getAll('id')
      return id !== undefined && more.length === 0 && /^\d+$/.test(id)
        ? { ok: true, link: `https://www.facebook.com/profile.php?id=${id}` }
        : invalid
    }
    if (['pages', 'people', 'groups'].includes(first.toLowerCase()) && segments.length >= 2) {
      return {
        ok: true,
        link: `https://www.facebook.com/${segments.slice(0, 3).map(quoteSegment).join('/')}`,
      }
    }
    return ok(first) ? { ok: true, link: handleLink(platform, first, linkedinKind) } : invalid
  }

  if (platform === 'linkedin') {
    const kind = first.toLowerCase()
    if (LINKEDIN_KINDS.has(kind) && ok(second)) {
      if (kind === 'pub') {
        return {
          ok: true,
          link: `https://www.linkedin.com/pub/${segments.slice(1, 5).map(quoteSegment).join('/')}`,
        }
      }
      return { ok: true, link: `https://www.linkedin.com/${kind}/${second}` }
    }
    return invalid
  }

  if (platform === 'youtube') {
    if (bareHost(url.hostname) === 'youtu.be') return invalid
    if (first.startsWith('@') && ok(first.slice(1))) {
      return { ok: true, link: `https://www.youtube.com/${first}` }
    }
    const name = /^[A-Za-z0-9._-]{1,100}$/
    if (YOUTUBE_KINDS.has(first.toLowerCase()) && name.test(second)) {
      return { ok: true, link: `https://www.youtube.com/${first.toLowerCase()}/${second}` }
    }
    return name.test(first) ? { ok: true, link: `https://www.youtube.com/${first}` } : invalid
  }

  const handle = first.startsWith('@') ? first.slice(1) : first
  return ok(handle) ? { ok: true, link: handleLink(platform, handle, linkedinKind) } : invalid
}

/** `value` as the platform's profile link ("" for nothing typed), or the code it is refused with. */
export function toProfileLink(
  platform: SocialPlatform,
  value: string,
  linkedinKind: LinkedInKind = 'company',
): SocialLinkResult {
  const text = value.trim()
  if (!text) return { ok: true, link: '' }
  if (/\s/.test(text)) return invalid
  if (looksLikeLink(text)) return fromLink(platform, text, linkedinKind)
  const handle = text.startsWith('@') ? text.slice(1) : text
  return HANDLES[platform].test(handle)
    ? { ok: true, link: handleLink(platform, handle, linkedinKind) }
    : invalid
}
