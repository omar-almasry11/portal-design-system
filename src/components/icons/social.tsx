import type { ReactElement, SVGProps } from 'react'

import { cn } from '@/lib/utils'

type IconProps = SVGProps<SVGSVGElement>

/**
 * Filled brand social icons (Lucide no longer ships trademarked brand marks).
 * Prefer the platform-keyed `<SocialIcon platform="…" />` / `socialIcons` map so
 * every surface renders the same artwork — don't hand-pick individual icons.
 */
function BrandGlyph({ className, children, ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('size-6', className)}
      {...props}
    >
      {children}
    </svg>
  )
}

export function FacebookIcon({ className, ...props }: IconProps) {
  return (
    <BrandGlyph className={cn('scale-110', className)} {...props}>
      <path
        d="M12 0C5.3868 0 0 5.3868 0 12C0 18.6132 5.3868 24 12 24C18.6132 24 24 18.6132 24 12C24 5.3868 18.6132 0 12 0ZM12 2.4C17.3161 2.4 21.6 6.68385 21.6 12C21.6 16.8174 18.0784 20.7756 13.4625 21.4781V14.8617H16.2563L16.6945 12.0234H13.4625V10.4719C13.4625 9.29227 13.8468 8.24531 14.9508 8.24531H16.7227V5.76797C16.4107 5.72597 15.7522 5.63438 14.5078 5.63438C11.9086 5.63438 10.3852 7.00717 10.3852 10.1344V12.0234H7.71328V14.8617H10.3852V21.4547C5.84435 20.689 2.4 16.7643 2.4 12C2.4 6.68385 6.68385 2.4 12 2.4Z"
        fill="currentColor"
      />
    </BrandGlyph>
  )
}

export function XIcon({ className, ...props }: IconProps) {
  return (
    <BrandGlyph className={cn('scale-90', className)} {...props}>
      <path
        d="M24 24L14.6145 10.0124L14.6305 10.0255L23.0929 0H20.265L13.3713 8.16L7.89684 0H0.480213L9.24251 13.0593L9.24144 13.0582L0 24H2.82792L10.4921 14.9215L16.5834 24H24ZM6.77634 2.18182L19.9449 21.8182H17.7039L4.52468 2.18182H6.77634Z"
        fill="currentColor"
      />
    </BrandGlyph>
  )
}

export function InstagramIcon({ className, ...props }: IconProps) {
  return (
    <BrandGlyph className={className} {...props}>
      <path
        d="M6.66667 0C2.99067 0 0 2.99067 0 6.66667V17.3333C0 21.0093 2.99067 24 6.66667 24H17.3333C21.0093 24 24 21.0093 24 17.3333V6.66667C24 2.99067 21.0093 0 17.3333 0H6.66667ZM6.66667 2.66667H17.3333C19.5387 2.66667 21.3333 4.46133 21.3333 6.66667V17.3333C21.3333 19.5387 19.5387 21.3333 17.3333 21.3333H6.66667C4.46133 21.3333 2.66667 19.5387 2.66667 17.3333V6.66667C2.66667 4.46133 4.46133 2.66667 6.66667 2.66667ZM18.6667 4C18.313 4 17.9739 4.14048 17.7239 4.39052C17.4738 4.64057 17.3333 4.97971 17.3333 5.33333C17.3333 5.68696 17.4738 6.02609 17.7239 6.27614C17.9739 6.52619 18.313 6.66667 18.6667 6.66667C19.0203 6.66667 19.3594 6.52619 19.6095 6.27614C19.8595 6.02609 20 5.68696 20 5.33333C20 4.97971 19.8595 4.64057 19.6095 4.39052C19.3594 4.14048 19.0203 4 18.6667 4ZM12 5.33333C8.324 5.33333 5.33333 8.324 5.33333 12C5.33333 15.676 8.324 18.6667 12 18.6667C15.676 18.6667 18.6667 15.676 18.6667 12C18.6667 8.324 15.676 5.33333 12 5.33333ZM12 8C14.2053 8 16 9.79467 16 12C16 14.2053 14.2053 16 12 16C9.79467 16 8 14.2053 8 12C8 9.79467 9.79467 8 12 8Z"
        fill="currentColor"
      />
    </BrandGlyph>
  )
}

export function LinkedinIcon({ className, ...props }: IconProps) {
  return (
    <BrandGlyph className={className} {...props}>
      <path
        d="M3.66667 0C1.65348 0 0 1.65348 0 3.66667V20.3333C0 22.3465 1.65348 24 3.66667 24H20.3333C22.3465 24 24 22.3465 24 20.3333V3.66667C24 1.65348 22.3465 0 20.3333 0H3.66667ZM3.66667 2H20.3333C21.2655 2 22 2.73452 22 3.66667V20.3333C22 21.2655 21.2655 22 20.3333 22H3.66667C2.73452 22 2 21.2655 2 20.3333V3.66667C2 2.73452 2.73452 2 3.66667 2ZM6.33333 4.66667C5.89131 4.66667 5.46738 4.84226 5.15482 5.15482C4.84226 5.46738 4.66667 5.89131 4.66667 6.33333C4.66667 6.77536 4.84226 7.19928 5.15482 7.51184C5.46738 7.82441 5.89131 8 6.33333 8C6.77536 8 7.19928 7.82441 7.51184 7.51184C7.82441 7.19928 8 6.77536 8 6.33333C8 5.89131 7.82441 5.46738 7.51184 5.15482C7.19928 4.84226 6.77536 4.66667 6.33333 4.66667ZM5.33333 9.33333C4.96467 9.33333 4.66667 9.63133 4.66667 10V18.6667C4.66667 19.0353 4.96467 19.3333 5.33333 19.3333H7.33333C7.702 19.3333 8 19.0353 8 18.6667V10C8 9.63133 7.702 9.33333 7.33333 9.33333H5.33333ZM10 9.33333C9.63133 9.33333 9.33333 9.63133 9.33333 10V18.6667C9.33333 19.0353 9.63133 19.3333 10 19.3333H12C12.3687 19.3333 12.6667 19.0353 12.6667 18.6667V13.6667C12.6667 12.7473 13.414 12 14.3333 12C15.2527 12 16 12.7473 16 13.6667V18.6667C16 19.0353 16.298 19.3333 16.6667 19.3333H18.6667C19.0353 19.3333 19.3333 19.0353 19.3333 18.6667V13.3333C19.3333 11.1273 17.5393 9.33333 15.3333 9.33333C14.308 9.33333 13.3753 9.72401 12.6667 10.3607V10C12.6667 9.63133 12.3687 9.33333 12 9.33333H10Z"
        fill="currentColor"
      />
    </BrandGlyph>
  )
}

export function YoutubeIcon({ className, ...props }: IconProps) {
  return (
    <BrandGlyph className={className} {...props}>
      <rect x="1" y="4" width="22" height="16" rx="5" stroke="currentColor" strokeWidth="2" />
      <path d="M10 8.5V15.5L16 12L10 8.5Z" fill="currentColor" />
    </BrandGlyph>
  )
}

export type SocialPlatform = 'facebook' | 'x' | 'instagram' | 'linkedin' | 'youtube'

/** Single source of truth — key social icons by platform so every surface matches. */
export const socialIcons: Record<SocialPlatform, (props: IconProps) => ReactElement> = {
  facebook: FacebookIcon,
  x: XIcon,
  instagram: InstagramIcon,
  linkedin: LinkedinIcon,
  youtube: YoutubeIcon,
}

/**
 * Standardized social icon — render by platform so all surfaces (footer, partner
 * profile, …) use identical artwork. Size/color via `className` (defaults to
 * `size-6`, `currentColor`).
 */
export function SocialIcon({ platform, ...props }: { platform: SocialPlatform } & IconProps) {
  const Glyph = socialIcons[platform]
  return <Glyph {...props} />
}
