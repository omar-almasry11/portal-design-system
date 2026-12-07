/**
 * A learning session as the learning page shows it.
 */
export type LearningSession = {
  id: string
  title: string
  type: 'webinar' | 'course'
  /** ISO 8601 with offset. */
  startsAt: string
  endsAt: string
  /** Points awarded for attending. */
  points?: number
  isFree: boolean
  language: 'en' | 'fr'
  /** The partner or programme behind the session; drives the placeholder logo. */
  hostName: string
  /** Enrolment link on the learning platform, resolved by the server. */
  launchUrl?: string
  /** Card image (the course thumbnail; a placeholder in stories). */
  image?: { src: string; alt: string }
}
