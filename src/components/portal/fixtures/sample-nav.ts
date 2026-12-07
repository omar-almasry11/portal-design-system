import {
  BookOpen,
  Building2,
  CalendarDays,
  CircleHelp,
  House,
  LifeBuoy,
  Megaphone,
  Sparkles,
  Tag,
  Wrench,
} from 'lucide-react'

import type { NavItem } from '@/lib/nav'

/** A sample menu for stories: a product portal with a directory, learning and resources. */
export const sampleMainNav: NavItem[] = [
  { label: 'Home', href: '/home', icon: House },
  { label: 'Directory', href: '/directory', icon: Building2 },
  { label: 'Offers', href: '/offers', icon: Tag },
  {
    label: 'Learning',
    href: '/learning',
    icon: BookOpen,
    children: [
      { label: 'Courses', href: '/learning/courses' },
      { label: 'Webinars', href: '/learning/webinars' },
      { label: 'Certifications', href: '/learning/certifications' },
    ],
  },
  { label: 'Marketing', href: '/marketing', icon: Megaphone },
  { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  {
    label: 'Tools & resources',
    href: '/resources',
    icon: Wrench,
    children: [
      { label: 'Guides', href: '/resources/guides' },
      { label: 'Booking tool', href: '/resources/booking-tool', newTab: true },
    ],
  },
]

export const sampleUtilityNav: NavItem[] = [
  { label: "What's new", href: '/whats-new', icon: Sparkles },
  { label: 'Help', href: '/help', icon: CircleHelp },
  { label: 'Getting started', href: '/getting-started', icon: LifeBuoy },
]
