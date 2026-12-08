import {
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  FileSearch,
  Globe,
  Home,
  LifeBuoy,
  Megaphone,
  Plane,
  Star,
  Tag,
  Users,
  Wrench,
} from 'lucide-react'

import type { NavItem } from '@/lib/nav'

/**
 * The Ensemble Member Portal's menu, as a member sees it: the main sections, with Partner
 * Programs, Analytics and Tools & Resources opening to their pages.
 */
export const sampleMainNav: NavItem[] = [
  { label: 'Home', href: '/home', icon: Home },
  { label: 'Partners', href: '/partners', icon: FileSearch },
  { label: 'Learning', href: '/learning', icon: BookOpen },
  { label: 'ADX Booking Platform', href: '/adx', icon: Plane },
  { label: 'Marketing', href: '/marketing', icon: Megaphone },
  { label: 'Events', href: '/events', icon: Star },
  { label: 'Calendar', href: '/calendar', icon: Calendar },
  { label: 'Offers', href: '/offers', icon: Tag },
  { label: 'Business Services', href: '/business-services', icon: Briefcase },
  {
    label: 'Partner Programs',
    href: '/partner-programs',
    icon: Users,
    children: [
      { label: 'Air', href: '/partner-programs/air' },
      { label: 'Cruise', href: '/partner-programs/cruise' },
      { label: 'Hotel', href: '/partner-programs/hotel' },
      { label: 'DMC', href: '/partner-programs/dmc' },
      { label: 'Insurance', href: '/partner-programs/insurance' },
    ],
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    children: [
      { label: 'Members Report', href: '/analytics' },
      { label: 'Revenue Management', href: '/analytics/revenue-management' },
    ],
  },
  {
    label: 'Tools & Resources',
    href: '/tools',
    icon: Wrench,
    children: [
      { label: 'All tools & resources', href: '/tools' },
      { label: 'Cruise Express', href: '/tools/cruise-express', newTab: true },
      { label: 'Sherpa', href: '/tools/sherpa' },
    ],
  },
  { label: 'Ensemble', href: '/ensemble', icon: Globe },
]

/** The menu pinned to the bottom of the sidebar. */
export const sampleUtilityNav: NavItem[] = [
  { label: 'Help', href: '/help', icon: LifeBuoy },
  { label: 'Getting Started', href: '/getting-started', icon: Compass },
]
