import type { LearningSession } from './types'

/**
 * Example sessions for story previews. The images are drawn placeholders in
 * `public/placeholders/learning/`.
 */
const session = (
  id: string,
  title: string,
  startsAt: string,
  endsAt: string,
  points: number,
  hostName: string,
  image: [file: string, alt: string],
): LearningSession => ({
  id,
  title,
  type: 'webinar',
  startsAt,
  endsAt,
  points,
  isFree: true,
  language: 'en',
  hostName,
  image: { src: `/placeholders/learning/${image[0]}`, alt: image[1] },
})

export const exampleSessions: LearningSession[] = [
  session(
    'new-ship-preview',
    '2026-10-21 - US Only - Meet the Willowmere Lark: A New Ship for a New Season - 200 Points',
    '2026-10-21T15:00:00-04:00',
    '2026-10-21T15:30:00-04:00',
    200,
    'Willowmere Cruises',
    ['cruise-at-sunset.jpg', 'Cruise ship docked at a pier under a sunset sky'],
  ),
  session(
    'multi-gen-market',
    '2026-10-22 - The Zero-Compromise Vacation: Mastering the Multi-Gen Market - 500 Points',
    '2026-10-22T15:00:00-04:00',
    '2026-10-22T15:30:00-04:00',
    500,
    'Partner Panel Series',
    ['family-beach.jpg', 'Family walking hand in hand along a beach'],
  ),
  session(
    'safari-specialists',
    '2026-10-28 - Beyond the Basics: Insider Knowledge from the Experts at Ochreland Trails - 200 Points',
    '2026-10-28T15:00:00-04:00',
    '2026-10-28T15:30:00-04:00',
    200,
    'Ochreland Trails',
    ['safari.jpg', 'Safari vehicle on a dirt track through open grassland'],
  ),
  session(
    'hotel-programs',
    '2026-10-29 - Unlock the Advantage: How Hotel Programs Help You Win - 200 Points',
    '2026-10-29T15:00:00-04:00',
    '2026-10-29T15:30:00-04:00',
    200,
    'Pebblemoor Hotels',
    ['resort-pool.jpg', 'Palm-lined pool at a tropical resort'],
  ),
  session(
    'seaside-chat',
    '2026-11-03 - Seaside Chat: November Partner of the Month - 500 Points',
    '2026-11-03T15:00:00-05:00',
    '2026-11-03T15:30:00-05:00',
    500,
    'Starwick Voyages',
    ['open-sea.jpg', 'Boat cutting a wake across the open sea'],
  ),
  session(
    'booking-tools',
    '2026-11-05 - New in the Booking Tools: More to Offer Every Client - 500 Points',
    '2026-11-05T15:00:00-05:00',
    '2026-11-05T15:30:00-05:00',
    500,
    'Booking Tools Team',
    ['poolside.jpg', 'Long resort pool lined with sun loungers and umbrellas'],
  ),
  session(
    'tour-planning',
    '2026-11-10 - Earn More with Meridale Tours: Easy Sales and the Latest Travel Trends - 500 Points',
    '2026-11-10T15:00:00-05:00',
    '2026-11-10T15:30:00-05:00',
    500,
    'Meridale Tours',
    ['resort-pool.jpg', 'Palm-lined pool at a tropical resort'],
  ),
  session(
    'bucket-list',
    '2026-12-10 - Once-in-a-Lifetime Bucket List Adventures - 500 Points',
    '2026-12-10T15:00:00-05:00',
    '2026-12-10T15:45:00-05:00',
    500,
    'Partner Panel Series',
    ['palm-sunset.jpg', 'Palm trees silhouetted against a sunset over the sea'],
  ),
]
