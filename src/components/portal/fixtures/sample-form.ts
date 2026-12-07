import type { SocialPlatform } from '@/components/icons/social'
import { appliesTo, type FormFieldDef, type FormSectionDef } from '@/lib/forms/types'
import { PAYMENT_METHOD_META, PAYMENT_METHOD_ORDER } from '@/lib/payments/payment-methods'

/*
 * A sample record form for stories: an organisation's profile, in two variants. It exercises
 * everything the form engine does: sections and fields gated by variant, a repeatable list, a
 * custom section body and a media section with a custom body appended.
 */

export type SampleVariant = 'hotel' | 'tour'

export type SampleSection =
  | 'profile_details'
  | 'contact_information'
  | 'social_media'
  | 'payment_information'
  | 'room_details'
  | 'itinerary_highlights'
  | 'contacts'
  | 'document_uploads'
  | 'media'

const SOCIAL: SocialPlatform[] = ['facebook', 'instagram', 'linkedin', 'x', 'youtube']

export const SAMPLE_SECTIONS: FormSectionDef<SampleSection>[] = [
  {
    id: 'profile_details',
    title: 'Profile Details',
    description: 'How the organisation appears at the top of its profile.',
    kind: 'fields',
  },
  {
    id: 'contact_information',
    title: 'Contact Information',
    description: 'How people reach the organisation.',
    kind: 'fields',
  },
  {
    id: 'social_media',
    title: 'Social Media',
    description: 'Links to the organisation’s social profiles.',
    kind: 'fields',
  },
  {
    id: 'payment_information',
    title: 'Payment Information',
    description: 'The payment types the organisation accepts.',
    kind: 'fields',
    excludeCategories: ['hotel'],
  },
  {
    id: 'room_details',
    title: 'Room Details',
    description: 'The room types on offer.',
    kind: 'fields',
    categories: ['hotel'],
  },
  {
    id: 'itinerary_highlights',
    title: 'Itinerary Highlights',
    description: 'What sets the tours apart.',
    kind: 'fields',
    categories: ['tour'],
  },
  {
    id: 'contacts',
    title: 'Contacts',
    description: 'The people to talk to.',
    kind: 'repeatable',
    repeatable: {
      addLabel: 'Add contact',
      itemTitleKey: 'first_name',
      untitledItemLabel: 'New contact',
      removeLabel: 'Delete',
      removeItemLabel: 'Delete {title}',
      emptyMessage: 'No contacts yet.',
      itemFields: [
        { key: 'first_name', label: 'First Name', control: 'text', section: 'contacts' },
        { key: 'last_name', label: 'Last Name', control: 'text', section: 'contacts' },
        { key: 'email', label: 'Email', control: 'email', section: 'contacts' },
      ],
    },
  },
  {
    id: 'document_uploads',
    title: 'Document Uploads',
    description: 'Signed agreements and other files.',
    kind: 'custom',
    categories: ['hotel'],
  },
  {
    id: 'media',
    title: 'Media',
    description: 'Videos and images shown on the profile.',
    kind: 'fields',
  },
]

export const SAMPLE_FIELDS: FormFieldDef<SampleSection>[] = [
  {
    key: 'name',
    label: 'Organisation Name',
    control: 'text',
    section: 'profile_details',
    required: true,
    disabled: true,
  },
  { key: 'tagline', label: 'Tagline', control: 'text', section: 'profile_details' },
  {
    key: 'about',
    label: 'Description',
    control: 'richtext',
    richTextPreset: 'full',
    section: 'profile_details',
    colSpan: 1,
    fillHeight: true,
  },
  {
    key: 'logo',
    label: 'Profile Picture',
    control: 'image',
    section: 'profile_details',
    imageShape: 'square',
    help: 'Click the image to upload a file or paste a link.',
  },
  {
    key: 'phone',
    label: 'Phone',
    control: 'phone',
    section: 'contact_information',
    required: true,
  },
  { key: 'email', label: 'Email', control: 'email', section: 'contact_information' },
  { key: 'website', label: 'Website', control: 'url', section: 'contact_information' },
  {
    key: 'nearest_airport',
    label: 'Nearest Airport',
    control: 'text',
    section: 'contact_information',
    categories: ['hotel'],
  },
  ...SOCIAL.map((platform): FormFieldDef<SampleSection> => ({
    key: `social_${platform}`,
    label: '',
    control: 'social',
    socialPlatform: platform,
    section: 'social_media',
  })),
  {
    key: 'payment_methods',
    label: 'Payment Methods',
    control: 'multiselect',
    section: 'payment_information',
    options: PAYMENT_METHOD_ORDER.map((value) => ({
      value,
      label: PAYMENT_METHOD_META[value].label,
    })),
    optionIcon: 'payment-method',
  },
  {
    key: 'rooms',
    label: 'Number of Rooms',
    control: 'number',
    section: 'room_details',
  },
  {
    key: 'room_types',
    label: 'Room Types',
    control: 'richtext',
    section: 'room_details',
  },
  {
    key: 'highlights',
    label: 'Highlights',
    control: 'richtext',
    section: 'itinerary_highlights',
  },
  {
    key: 'media_videos',
    label: 'Videos',
    control: 'videoUrls',
    section: 'media',
    help: 'Paste a link to a YouTube or Vimeo video.',
  },
]

/** The sections a variant shows, in order. */
export function sampleSections(variant: SampleVariant) {
  return SAMPLE_SECTIONS.filter((s) => appliesTo(s.categories, variant, s.excludeCategories))
}

/** The flat fields a variant shows. */
export function sampleFields(variant: SampleVariant) {
  return SAMPLE_FIELDS.filter((f) => appliesTo(f.categories, variant, f.excludeCategories))
}

const shared = {
  name: 'Harbourline Collection',
  about: '<p>Boutique stays and small-group journeys along the coast.</p>',
  logo: '',
  phone: '+1 416 555 0134',
  email: 'hello@example.com',
  website: 'https://example.com',
  social_instagram: 'https://www.instagram.com/example',
  media_videos: [],
  contacts: [{ first_name: 'Jordan', last_name: 'Avery', email: 'jordan@example.com' }],
}

export const hotelSample: Record<string, unknown> = {
  ...shared,
  tagline: 'Coastal stays, done quietly well',
  nearest_airport: 'YYZ',
  rooms: '48',
  room_types: '<p>Ocean-view suites and garden rooms.</p>',
}

export const tourSample: Record<string, unknown> = {
  ...shared,
  name: 'Harbourline Journeys',
  tagline: 'Small groups, long coastlines',
  payment_methods: ['visa', 'mastercard'],
  highlights: '<ul><li><p>Twelve guests at most</p></li></ul>',
}
