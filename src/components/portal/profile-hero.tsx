import type { ReactNode } from 'react'
import { BadgeCheck, ImageIcon } from 'lucide-react'

import { ExpandableText } from '@/components/portal/expandable-text'
import { SocialIcon, type SocialPlatform } from '@/components/icons/social'
import { Tag } from '@/components/ui/tag'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export type ProfileSocialLink = {
  label: string
  href: string
  platform: SocialPlatform
}

/**
 * The identity card at the top of every profile page: a partner's (`/partner-profile`), an
 * agency's (`/agency`) and a person's (`/profile`, and an admin's view of one). The banner,
 * the logo or photo overlapping it, the name, and the social links and actions.
 *
 * The caller passes the images as elements (`banner` fills the area, `logo` sits in the frame)
 * because they come from different hosts per record type. `imageShape="round"` frames a person's
 * photo; the default square frame holds a logo. `verifiedLabel`, when given, draws the verified
 * badge beside the name; pass it only when the server says the profile is complete.
 */
export function ProfileHero({
  name,
  tagline,
  category,
  badges = [],
  verifiedLabel,
  stamp,
  logo,
  imageShape = 'square',
  banner,
  socialLinks = [],
  actions,
  className,
}: {
  name: string
  /** One line under the name: a partner's tagline, an agency's parent company, a person's title. */
  tagline?: string
  /** The tag above the name: a partner's category, an agency's type, a person's company. */
  category?: string
  /** Outline tags under the tagline ("Member since …", a partner's designations). */
  badges?: string[]
  verifiedLabel?: string
  /** A designation stamp (Partner of the Month) laid over the banner's corner. */
  stamp?: ReactNode
  logo?: ReactNode
  /** `square` for a logo, `round` for a person's photo. */
  imageShape?: 'square' | 'round'
  banner?: ReactNode
  socialLinks?: ProfileSocialLink[]
  actions?: ReactNode
  className?: string
}) {
  const round = imageShape === 'round'

  return (
    <Card className={cn('gap-0 overflow-hidden p-0', className)}>
      <div
        className="bg-secondary relative z-0 min-h-40 overflow-hidden"
        data-testid="profile-banner"
      >
        {banner ?? (
          <div className="text-muted-foreground absolute inset-0 flex items-center justify-center">
            <ImageIcon className="size-8" aria-hidden="true" />
          </div>
        )}
        {stamp && <div className="absolute top-4 right-4 w-24 sm:w-28">{stamp}</div>}
      </div>

      {/* Keep the identity vertically stacked through tablet widths. With the persistent
          sidebar, a tablet viewport does not leave enough content width for the logo,
          name, and tagline to share one row without crowding. The action stays on the
          trailing edge of the card. */}
      <div className="px-card pb-card relative z-10 flex flex-col items-stretch gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-4 xl:flex-row xl:items-end">
          <div
            className={cn(
              'bg-card text-secondary-foreground relative z-10 -mt-16 flex size-36 shrink-0 items-center justify-center overflow-hidden border',
              round ? 'rounded-full border-4' : 'rounded-xl p-3',
            )}
          >
            {logo ?? <ImageIcon className="text-muted-foreground size-8" aria-hidden="true" />}
          </div>
          <div className="xl:pt-card min-w-0 flex-1">
            {category && <Tag variant="secondary">{category}</Tag>}
            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-heading-48 mb-0 min-w-0 break-words">{name}</h2>
              {verifiedLabel && (
                <span className="text-brand-ink inline-flex shrink-0" title={verifiedLabel}>
                  <BadgeCheck aria-hidden className="size-7" />
                  <span className="sr-only">{verifiedLabel}</span>
                </span>
              )}
            </div>
            {tagline && (
              <ExpandableText lines={2} className="text-muted-foreground mt-0.5">
                {tagline}
              </ExpandableText>
            )}
            {badges.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <Tag key={badge} variant="outline">
                    {badge}
                  </Tag>
                ))}
              </div>
            )}
            {socialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.platform}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="text-brand-ink hover:bg-accent hover:text-accent-foreground focus-visible:ring-focus-ring flex size-9 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2"
                  >
                    <SocialIcon platform={social.platform} className="size-4.5" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2 self-end">{actions}</div>
        )}
      </div>
    </Card>
  )
}
