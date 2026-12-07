import type { ReactNode } from 'react'

type FoundationPageProps = {
  title: string
  description: ReactNode
  children: ReactNode
}

/**
 * Shared visual shell for Foundation stories.
 *
 * A light documentation canvas on its own presentation tokens (`--docs-*`), matching the
 * Storybook chrome and the written pages under Getting Started. Application examples keep
 * their actual theme values inside this shell.
 */
export function FoundationPage({ title, description, children }: FoundationPageProps) {
  return (
    <div className="foundation-page min-h-screen">
      <div className="max-w-wide px-page-inline py-page-block mx-auto">
        <header className="foundation-border border-b pt-6 pb-10">
          <h1 className="foundation-text text-heading-40 md:text-heading-48 max-w-reading">
            {title}
          </h1>
          <div className="foundation-muted text-copy-18 max-w-reading mt-4">{description}</div>
        </header>
        <div className="pt-10">{children}</div>
      </div>
    </div>
  )
}
