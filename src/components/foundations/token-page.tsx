import type { ReactNode } from 'react'

import { FoundationPage } from '@/components/foundations/foundation-page'

export type TokenSection = {
  title: string
  description?: ReactNode
  table: ReactNode
}

type TokenReferencePageProps = {
  title: string
  description: ReactNode
  sections: TokenSection[]
}

/** The frame of a Tokens reference page: an introduction, then one titled table per group. */
export function TokenReferencePage({ title, description, sections }: TokenReferencePageProps) {
  return (
    <FoundationPage title={title} description={description}>
      {sections.map((section, index) => (
        <section
          key={section.title}
          className={index === 0 ? undefined : 'ds-token-section'}
          aria-label={section.title}
        >
          <h2 className="ds-token-section-title">{section.title}</h2>
          {section.description && <p className="ds-token-section-text">{section.description}</p>}
          {section.table}
        </section>
      ))}
    </FoundationPage>
  )
}
