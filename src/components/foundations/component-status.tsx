import { Check, Minus } from 'lucide-react'

/*
 * The table of Getting Started › Component status. It reads every story file's own source, so
 * the page is never written by hand and cannot fall behind the library: a component appears
 * when its story file does, and a column turns to "yes" when the file gains what it checks.
 */

const sources = import.meta.glob<string>('../**/*.stories.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

type Status = {
  title: string
  category: string
  name: string
  stories: number
  guidance: boolean
  interaction: boolean
  french: boolean
  dark: boolean
}

/** Pages about a set of things, not one component. */
const SET_PAGES = new Set(['Foundations', 'Tokens', 'Patterns'])

const statuses: Status[] = Object.values(sources)
  .flatMap((source): Status[] => {
    // The meta's title is the first one written as `<Category>/<Name>`; a fixture's `title` is not.
    const title = /\btitle:\s*'([A-Z][^'/]*\/[^']+)'/.exec(source)?.[1]
    if (!title) return []
    const [category = '', ...rest] = title.split('/')
    if (SET_PAGES.has(category)) return []
    return [
      {
        title,
        category: rest.length > 1 ? `${category} › ${rest.slice(0, -1).join(' › ')}` : category,
        name: rest.at(-1) ?? title,
        stories: source.match(/^export const \w+(: \w+)? = /gm)?.length ?? 0,
        guidance: /\*\*Use it for\*\*/.test(source),
        interaction: /\bplay:|\bplay\(/.test(source),
        french: /locale:\s*'fr'/.test(source),
        dark: /theme:\s*'dark'/.test(source),
      },
    ]
  })
  .sort((a, b) => a.title.localeCompare(b.title))

function Mark({ yes }: { yes: boolean }) {
  return yes ? (
    <span className="ds-status-yes">
      <Check size={14} aria-hidden="true" />
      Yes
    </span>
  ) : (
    <span className="ds-status-no">
      <Minus size={14} aria-hidden="true" />
      No
    </span>
  )
}

const count = (test: (status: Status) => boolean) => statuses.filter(test).length

/** How many components the library has, and how many meet each check. */
export function ComponentStatusSummary() {
  const figures = [
    { label: 'Components', value: statuses.length },
    { label: 'Stories', value: statuses.reduce((sum, status) => sum + status.stories, 0) },
    { label: 'With written guidance', value: count((status) => status.guidance) },
    { label: 'With an interaction test', value: count((status) => status.interaction) },
    { label: 'With a French story', value: count((status) => status.french) },
  ]
  return (
    <div className="sb-unstyled ds-status-summary">
      {figures.map((figure) => (
        <div key={figure.label} className="ds-card">
          <p className="ds-status-figure">{figure.value}</p>
          <p className="ds-card-text">{figure.label}</p>
        </div>
      ))}
    </div>
  )
}

/** One row per component page, grouped by the sidebar's categories. */
export function ComponentStatusTable() {
  return (
    <div className="sb-unstyled ds-token-scroll">
      <table className="ds-table" data-component-status>
        <thead>
          <tr>
            <th scope="col">Component</th>
            <th scope="col">Category</th>
            <th scope="col">Stories</th>
            <th scope="col">Guidance</th>
            <th scope="col">Interaction</th>
            <th scope="col">French</th>
            <th scope="col">Dark</th>
          </tr>
        </thead>
        <tbody>
          {statuses.map((status) => (
            <tr key={status.title}>
              <th scope="row">
                <code>{status.name}</code>
              </th>
              <td>{status.category}</td>
              <td>{status.stories}</td>
              <td>
                <Mark yes={status.guidance} />
              </td>
              <td>
                <Mark yes={status.interaction} />
              </td>
              <td>
                <Mark yes={status.french} />
              </td>
              <td>
                <Mark yes={status.dark} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
