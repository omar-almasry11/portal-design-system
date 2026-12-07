import { cn } from '@/lib/utils'
import { AspectRatio } from '@/components/ui/aspect-ratio'

/**
 * Google Maps embed by address/query — no API key needed (uses the public
 * `output=embed` endpoint). For partner locations, offices, event venues.
 */
export function MapEmbed({
  query,
  zoom = 13,
  ratio = 16 / 9,
  title = 'Map',
  className,
}: {
  query: string
  zoom?: number
  ratio?: number
  title?: string
  className?: string
}) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`
  return (
    <div className={cn('overflow-hidden rounded-xl border', className)}>
      <AspectRatio ratio={ratio}>
        <iframe
          title={title}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0"
        />
      </AspectRatio>
    </div>
  )
}
