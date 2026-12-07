import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { cn } from '@/lib/utils'

export type ImageBannerProps = {
  /** The banner artwork. Its text is part of the image, so `alt` must say the same thing. */
  src: string
  /** What the link does, as the artwork says it (e.g. "Launch the booking tool now: …"). */
  alt: string
  width: number
  height: number
  /** An internal path, or an `https://` URL that opens in a new tab. */
  href: string
  /** Serve the file as is — for CMS media, whose host the image optimizer is not configured for. */
  unoptimized?: boolean
  className?: string
}

/**
 * A promotional image that is itself the link, such as a home page tile above the newsfeed.
 * An external destination opens in a new tab and says so to screen readers.
 */
export function ImageBanner({
  src,
  alt,
  width,
  height,
  href,
  unoptimized,
  className,
}: ImageBannerProps) {
  const t = useTranslations('Primitives')
  const external = /^https?:\/\//.test(href)
  const linkClassName = cn(
    'border-border hover:shadow-card-hover focus-visible:ring-focus-ring block overflow-hidden rounded-xl border transition-shadow outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    className,
  )
  const content = (
    <>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        unoptimized={unoptimized}
        className="h-auto w-full"
      />
      {external && <span className="sr-only">{t('opensInNewTab')}</span>}
    </>
  )

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClassName}>
      {content}
    </a>
  ) : (
    <Link href={href} className={linkClassName}>
      {content}
    </Link>
  )
}
