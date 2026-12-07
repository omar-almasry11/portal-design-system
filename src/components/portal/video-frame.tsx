import { AspectRatio } from '@/components/ui/aspect-ratio'

/**
 * A YouTube or Vimeo player at 16:9, with the frame restrictions the portal uses for every
 * partner video. `src` must come from `lib/media/video-embed.ts` (`toVideoEmbed` or
 * `readVideoLink`), which rebuilds it from the video id: never pass a stored link straight in.
 *
 * Shared by the profile's `MediaShowcase` and the edit form's preview (`VideoUrlList`), so the
 * sandbox is written once.
 */
export function VideoFrame({
  src,
  title,
  loading = 'lazy',
}: {
  src: string
  title: string
  loading?: 'lazy' | 'eager'
}) {
  return (
    <AspectRatio ratio={16 / 9}>
      <iframe
        src={src}
        title={title}
        loading={loading}
        /*
         * Both flags are required by the YouTube and Vimeo players. The usual warning that
         * `allow-scripts` + `allow-same-origin` cancels the sandbox applies to *same-origin*
         * frames, which could then remove their own sandbox attribute; these are cross-origin
         * by construction, so the remaining restrictions (no top-level navigation, no forms,
         * no downloads) still hold.
         */
        sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
        /* Clipboard write supports the player's user-initiated copy-link control; clipboard
           read, accelerometer, and gyroscope remain unavailable. */
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        className="size-full border-0"
      />
    </AspectRatio>
  )
}
