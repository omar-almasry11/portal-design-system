'use client'

import { createContext, useContext, type ReactNode } from 'react'

import type { ImageMutationResult } from './types'

export type { ImageMutationResult }

/**
 * The media capabilities a form's owner can lend to its fields.
 *
 * Keyed by field key rather than exposed as per-field props because the entity form is
 * generic: it renders whatever the registry declares and has no vocabulary for "the
 * profile picture". The caller — which does know — maps the key to an endpoint.
 *
 * Every member is optional. A form whose entity has no upload endpoint yet simply omits
 * them, and the controls say so rather than offering an action that cannot work.
 */
export type EntityFormMedia = {
  /** Store the file and persist it against the record. Resolves with the stored URL. */
  uploadImage?: (fieldKey: string, file: File) => Promise<ImageMutationResult>
  /** Clear the stored image for this field. */
  removeImage?: (fieldKey: string) => Promise<ImageMutationResult>
}

const EntityFormMediaContext = createContext<EntityFormMedia>({})

/**
 * Context rather than props because `FieldRenderer` sits two layers below `EntityForm`
 * and will sit deeper still once repeatable sections render their item fields through
 * the same renderer. Threading an upload handler down that path by hand would put a
 * media-shaped prop on every intermediate component that has nothing to do with media.
 */
export function EntityFormMediaProvider({
  value,
  children,
}: {
  value: EntityFormMedia
  children: ReactNode
}) {
  return <EntityFormMediaContext.Provider value={value}>{children}</EntityFormMediaContext.Provider>
}

/** Empty object when no provider is present — every capability is optional by design. */
export function useEntityFormMedia(): EntityFormMedia {
  return useContext(EntityFormMediaContext)
}
