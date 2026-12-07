/**
 * Partner video links: reading what a person pastes, and turning a stored link into something
 * safe to render.
 *
 * A video link is text a partner enters on their own profile. Put straight into an
 * `<iframe src>`, it would let any partner frame any origin inside an authenticated member page.
 *
 * The rule here is an **allowlist**, not a blocklist: a link becomes an embed only if it is
 * positively a single video on YouTube or Vimeo. The embed URL is **rebuilt from the extracted
 * id**, never passed through, so no query string a partner appended survives into the frame.
 *
 * Two entry points:
 * - `readVideoLink` — the edit form. Forgiving about *how* a link is written (no `https://`, the
 *   whole embed code, a share link) and specific about *why* one is refused, so the form can say
 *   what to do instead. The server applies the same rule on save; this copy only gives the
 *   instant feedback.
 * - `toVideoEmbed` — the profile page. Strict about the stored value, and degrades anything it
 *   will not frame to a plain link, such as a YouTube *channel*, which is still worth opening.
 */

export type VideoProvider = 'youtube' | 'vimeo'

/** One video, as the provider names it. `hash` is the private part of an unlisted Vimeo link. */
export type VideoRef = { provider: VideoProvider; id: string; hash?: string }

export type VideoEmbed =
  | { kind: 'embed'; src: string; provider: VideoProvider }
  | { kind: 'link'; href: string }
  | { kind: 'invalid' }

/** Why a pasted link is not a video the gallery takes. The same codes the server refuses with. */
export type VideoLinkProblem =
  'not_a_link' | 'youtube_not_a_video' | 'vimeo_not_a_video' | 'unsupported_site'

export type VideoLink =
  | {
      ok: true
      video: VideoRef
      /** The one stored form: `https://www.youtube.com/watch?v=ID` or `https://vimeo.com/ID[/HASH]`. */
      url: string
      /** The player address, rebuilt from the id. */
      embedSrc: string
      /** A still from the provider, or `null` when there is none without an API call (Vimeo). */
      thumbnail: string | null
    }
  | { ok: false; problem: VideoLinkProblem }

/** Ids are opaque to us; constrain them rather than trusting whatever was in the path. */
const YOUTUBE_ID = /^[\w-]{6,20}$/
const VIMEO_ID = /^\d{5,15}$/
/** The private part of an unlisted Vimeo video: `vimeo.com/<id>/<hash>` or `?h=<hash>`. */
const VIMEO_HASH = /^[\da-f]{6,20}$/i

/** Paths that are YouTube pages, not players — a channel or playlist cannot be framed. */
const YOUTUBE_NON_VIDEO_PREFIX = /^\/(@|c\/|channel\/|user\/|playlist|results)/

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'youtu.be',
])
const VIMEO_HOSTS = new Set(['vimeo.com', 'player.vimeo.com'])

function hostOf(url: URL) {
  return url.hostname.toLowerCase().replace(/^www\./, '')
}

function parseStrict(raw: string): URL | null {
  try {
    const url = new URL(raw.trim())
    // Scheme allowlist. `javascript:` and `data:` in a frame src are the reason this check
    // exists; anything not http(s) is not a video regardless.
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

/** The `src` of a pasted `<iframe>` embed code, with the `&amp;` HTML escapes undone. */
function iframeSrc(raw: string): string | null {
  const match = /<iframe\b[^>]*?\bsrc\s*=\s*(["'])(.*?)\1/i.exec(raw)
  return match?.[2] ? match[2].replace(/&amp;/g, '&') : null
}

/**
 * What a person most likely meant: the embed code's `src`, the first link in a sentence, a
 * protocol-relative or scheme-less address given `https://`.
 */
function parseLenient(raw: string): URL | null {
  let text = raw.trim()
  if (/<iframe\b/i.test(text)) {
    const src = iframeSrc(text)
    if (!src) return null
    text = src.trim()
  } else if (/\s/.test(text)) {
    const first = /https?:\/\/\S+/i.exec(text)
    if (!first) return null
    text = first[0]
  }
  if (text.startsWith('//')) text = `https:${text}`
  else if (!/^[a-z][a-z\d+.-]*:/i.test(text)) text = `https://${text}`
  return parseStrict(text)
}

function youtubeId(url: URL): string | null {
  const host = hostOf(url)
  if (host === 'youtu.be') return url.pathname.slice(1).split('/')[0] || null
  if (!YOUTUBE_HOSTS.has(host)) return null
  if (YOUTUBE_NON_VIDEO_PREFIX.test(url.pathname)) return null
  if (url.pathname === '/watch') return url.searchParams.get('v')
  const [segment, id] = url.pathname.split('/').filter(Boolean)
  if (segment === 'embed' || segment === 'v' || segment === 'shorts' || segment === 'live') {
    return id ?? null
  }
  return null
}

function vimeoRef(url: URL): { id: string; hash?: string } | null {
  const host = hostOf(url)
  const segments = url.pathname.split('/').filter(Boolean)
  const queryHash = url.searchParams.get('h') ?? undefined

  if (host === 'player.vimeo.com') {
    return segments[0] === 'video' && segments[1] ? { id: segments[1], hash: queryHash } : null
  }
  if (host !== 'vimeo.com') return null

  // vimeo.com/<id> and the unlisted vimeo.com/<id>/<hash>.
  if (segments[0] && /^\d+$/.test(segments[0])) {
    return { id: segments[0], hash: segments[1] ?? queryHash }
  }
  // A video opened inside a channel, group, album or showcase still names its own id.
  if (segments[0] === 'channels' && segments[2]) return { id: segments[2], hash: queryHash }
  if (segments[0] === 'groups' && segments[2] === 'videos' && segments[3]) {
    return { id: segments[3], hash: queryHash }
  }
  if ((segments[0] === 'album' || segments[0] === 'showcase') && segments[2] === 'video') {
    return segments[3] ? { id: segments[3], hash: queryHash } : null
  }
  return null
}

/** The video a URL points at, or `null`. Only an id (and hash) that look like one count. */
function videoRef(url: URL): VideoRef | null {
  const yt = youtubeId(url)
  if (yt && YOUTUBE_ID.test(yt)) return { provider: 'youtube', id: yt }

  const vimeo = vimeoRef(url)
  if (vimeo && VIMEO_ID.test(vimeo.id)) {
    // A hash that does not look like one is dropped rather than refusing the video: the public
    // part still identifies it, and a public video plays without it.
    const hash = vimeo.hash && VIMEO_HASH.test(vimeo.hash) ? vimeo.hash.toLowerCase() : undefined
    return hash ? { provider: 'vimeo', id: vimeo.id, hash } : { provider: 'vimeo', id: vimeo.id }
  }
  return null
}

function embedSrcOf(video: VideoRef): string {
  if (video.provider === 'youtube') {
    // `youtube-nocookie` is YouTube's own privacy-enhanced player host: same player, no
    // tracking cookie until the member actually presses play.
    return `https://www.youtube-nocookie.com/embed/${video.id}`
  }
  const base = `https://player.vimeo.com/video/${video.id}`
  return video.hash ? `${base}?h=${video.hash}` : base
}

/** The stored form of a video link. The server stores exactly this. */
export function canonicalVideoUrl(video: VideoRef): string {
  if (video.provider === 'youtube') return `https://www.youtube.com/watch?v=${video.id}`
  return video.hash
    ? `https://vimeo.com/${video.id}/${video.hash}`
    : `https://vimeo.com/${video.id}`
}

/** Two links are the same video when the provider and id match, however each was written. */
export function sameVideo(a: VideoRef, b: VideoRef): boolean {
  return a.provider === b.provider && a.id === b.id
}

/**
 * Read a link a person pasted into the edit form. Accepts any way a YouTube or Vimeo video is
 * commonly shared; refuses everything else with the reason, so the form can explain it.
 */
export function readVideoLink(raw: string | null | undefined): VideoLink {
  const url = raw?.trim() ? parseLenient(raw) : null
  if (!url) return { ok: false, problem: 'not_a_link' }

  const video = videoRef(url)
  if (video) {
    return {
      ok: true,
      video,
      url: canonicalVideoUrl(video),
      embedSrc: embedSrcOf(video),
      thumbnail:
        video.provider === 'youtube' ? `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg` : null,
    }
  }

  const host = hostOf(url)
  if (YOUTUBE_HOSTS.has(host)) return { ok: false, problem: 'youtube_not_a_video' }
  if (VIMEO_HOSTS.has(host)) return { ok: false, problem: 'vimeo_not_a_video' }
  return { ok: false, problem: 'unsupported_site' }
}

/**
 * Classify one stored URL for the profile page.
 *
 * `invalid` is reserved for input that is not a usable URL at all, so a caller can drop it
 * rather than rendering a broken link.
 */
export function toVideoEmbed(raw: string | null | undefined): VideoEmbed {
  if (!raw?.trim()) return { kind: 'invalid' }

  const url = parseStrict(raw)
  if (!url) return { kind: 'invalid' }

  const video = videoRef(url)
  if (video) return { kind: 'embed', src: embedSrcOf(video), provider: video.provider }

  // A real URL we will not frame. Members can still follow it; the browser treats it as an
  // ordinary outbound link rather than content inside our page.
  return { kind: 'link', href: url.toString() }
}
