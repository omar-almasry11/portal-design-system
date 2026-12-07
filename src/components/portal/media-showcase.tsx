import { ChevronDown, ExternalLink } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { toVideoEmbed, type VideoEmbed } from '@/lib/media/video-embed'
import { spansFullRow } from '@/lib/media/fill-rows'
import { cn } from '@/lib/utils'
import { MasonryGrid } from './masonry-grid'
import { MediaGallery, type GalleryImage } from './media-gallery'
import { VideoFrame } from './video-frame'

/** How many videos show before "Show N more videos". */
export const VIDEOS_VISIBLE = 2

export type ShowcaseVideo = {
  id: string
  title: string
  /**
   * The URL exactly as the partner stored it. **Not** a pre-built embed src.
   *
   * This component classifies it itself so no caller can hand it a frame source we did
   * not derive — the previous `embedUrl` prop made "partner text goes straight into an
   * iframe" the path of least resistance, and that is what it did.
   */
  url: string
}

/**
 * Mixed image/video presentation for partner and marketing detail pages: the photos as a mosaic
 * of at most five that opens a full gallery (`MediaGallery`, `layout="mosaic"`), then the
 * videos, the first two shown and any others behind "Show N more videos" (a native
 * `<details>`, so no script is needed to expand them). No grid leaves an empty spot at the end:
 * an odd last video takes the whole row.
 */
export function MediaShowcase({
  images = [],
  videos = [],
  className,
}: {
  images?: GalleryImage[]
  videos?: ShowcaseVideo[]
  className?: string
}) {
  type Renderable = ShowcaseVideo & { embed: Exclude<VideoEmbed, { kind: 'invalid' }> }

  const classified = videos
    .map((video) => ({ ...video, embed: toVideoEmbed(video.url) }))
    // A value that is not a usable URL is dropped rather than rendered as a dead link.
    // The predicate is what narrows the union for the JSX below — a plain `.filter`
    // leaves `invalid` in the type and the `href` access stops compiling.
    .filter((video): video is Renderable => video.embed.kind !== 'invalid')

  // Called by `.map`, so it gets the index and the list: an odd last video takes the whole row
  // rather than leaving an empty spot beside it (`lib/media/fill-rows.ts`).
  const renderVideo = (video: Renderable, index: number, list: Renderable[]) => (
    <div
      key={video.id}
      className={cn(
        'bg-muted overflow-hidden rounded-xl border',
        spansFullRow(index, list.length) && 'lg:col-span-2',
      )}
    >
      {video.embed.kind === 'embed' ? (
        <VideoFrame src={video.embed.src} title={video.title} />
      ) : (
        /* A real URL on a host we will not frame — a channel page, a partner's
           own media library. Still reachable, just not mounted inside the portal. */
        <a
          href={video.embed.href}
          target="_blank"
          rel="noreferrer noopener"
          className="hover:bg-accent focus-visible:ring-ring/50 flex items-center gap-3 p-4 outline-none focus-visible:ring-2"
        >
          <ExternalLink className="text-muted-foreground size-5 shrink-0" />
          <span className="min-w-0">
            <span className="text-copy-14 block font-medium">{video.title}</span>
            <span className="text-muted-foreground text-label-12 block truncate">
              {video.embed.href}
            </span>
          </span>
        </a>
      )}
    </div>
  )

  const t = useTranslations('Primitives.gallery')
  const shownVideos = classified.slice(0, VIDEOS_VISIBLE)
  const moreVideos = classified.slice(VIDEOS_VISIBLE)

  return (
    <div className={cn('space-y-5', className)}>
      {images.length > 0 && <MediaGallery images={images} layout="mosaic" />}

      {shownVideos.length > 0 && (
        <MasonryGrid className="gap-grid lg:grid-cols-2">
          {shownVideos.map(renderVideo)}
        </MasonryGrid>
      )}

      {moreVideos.length > 0 && (
        <details className="group">
          <summary className="text-link link-text text-copy-14 flex w-fit list-none items-center gap-1 font-medium">
            <span className="group-open:hidden">
              {t('moreVideos', { count: moreVideos.length })}
            </span>
            <span className="hidden group-open:inline">{t('fewerVideos')}</span>
            <ChevronDown
              aria-hidden
              className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <MasonryGrid className="gap-grid mt-5 lg:grid-cols-2">
            {moreVideos.map(renderVideo)}
          </MasonryGrid>
        </details>
      )}
    </div>
  )
}
