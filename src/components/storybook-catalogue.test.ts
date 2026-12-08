import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import ts from 'typescript'
import { describe, expect, it } from 'vitest'

/**
 * The Storybook catalogue rules, so a component can always be found in Storybook by the name it
 * is imported by:
 *
 * 1. A story's title is `<Category>/<ExportName>`, or `Features/<Area>/<ExportName>`, where the
 *    category is one of the sidebar categories in `.storybook/main.ts` and the last part is a
 *    component the story file imports, spelled exactly as it is exported. Foundations, Tokens and
 *    Patterns pages describe a set of things, so their last part is free text.
 * 2. Every component exported from `components/ui` and `components/portal` has a page of its own,
 *    or is a part listed in its parent page's `subcomponents`, or is named below: in `NO_PAGE`
 *    with the reason it needs none, or in `STORY_TO_WRITE`.
 *
 * Both lists only shrink: a name that gets a page, or is no longer exported, fails here until it
 * is taken off.
 */

const SRC = fileURLToPath(new URL('..', import.meta.url))
const MAIN = path.join(SRC, '..', '.storybook', 'main.ts')

/** Pages about a set of things, not one component: their last title part is free text. */
const SET_PAGES = new Set(['Foundations', 'Tokens', 'Patterns'])

/**
 * Exported, but not a component someone picks from the library, so no page of its own: a part
 * that only exists inside one component, or a route's own content. Each says why.
 */
const NO_PAGE: Record<string, string> = {
  // Parts of the app shell.
  SidebarNav: 'part of PortalSidebar, reused in a mobile header',
  PortalLogo: 'part of PortalSidebar; shown on Foundations › Logos',
  MemberPortalLogo: 'product wordmark; shown on Foundations › Logos',
  EnsembleMonogram: 'brand monogram; shown on Foundations › Logos',
  // Drawn only through Badge's variants.
  PartnerOfTheMonthMark: 'drawn by Badge variant="partner-of-the-month"',
  StrategicPartnerMark: 'drawn by Badge variant="strategic-partner"',
  // Rendered by EntityForm from a section's config, never placed by hand.
  RepeatableSection: 'rendered by EntityForm from a section config',
  VideoFrame: 'the shared player of MediaShowcase and VideoUrlList; seen on their pages',
}

/**
 * Files whose components have no story yet: the backlog. Write the story (and list the file's
 * parts as its `subcomponents`), then take the file off.
 */
const STORY_TO_WRITE: string[] = []

type StoryFile = {
  file: string
  title: string | undefined
  subcomponents: string[]
  imports: Set<string>
}

/** `file` relative to `src/`, always with `/`, as the lists above write it (Windows gives `\`). */
function relativeToSrc(file: string): string {
  return path.relative(SRC, file).split(path.sep).join('/')
}

function listFiles(dir: string, keep: (file: string) => boolean): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter(keep)
    .map((file) => path.join(dir, file))
    .sort()
}

function parse(file: string): ts.SourceFile {
  return ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
}

/** `{…} satisfies Meta`, `{…} as Meta`, `({…})` → `{…}`. */
function unwrap(node: ts.Expression): ts.Expression {
  let current = node
  while (
    ts.isSatisfiesExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isParenthesizedExpression(current)
  ) {
    current = current.expression
  }
  return current
}

function property(object: ts.ObjectLiteralExpression, name: string) {
  return object.properties.find(
    (p) =>
      (ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)) &&
      ts.isIdentifier(p.name) &&
      p.name.text === name,
  )
}

function readStoryFile(file: string): StoryFile {
  const source = parse(file)
  const imports = new Set<string>()
  let meta: ts.ObjectLiteralExpression | undefined

  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      const bindings = statement.importClause?.namedBindings
      if (bindings && ts.isNamedImports(bindings)) {
        for (const element of bindings.elements) imports.add(element.name.text)
      }
    }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && declaration.name.text === 'meta') {
          const value = declaration.initializer && unwrap(declaration.initializer)
          if (value && ts.isObjectLiteralExpression(value)) meta = value
        }
      }
    }
    if (ts.isExportAssignment(statement)) {
      const value = unwrap(statement.expression)
      if (ts.isObjectLiteralExpression(value)) meta = value
    }
  }

  const title = meta && property(meta, 'title')
  const subcomponents = meta && property(meta, 'subcomponents')
  return {
    file: relativeToSrc(file),
    title:
      title && ts.isPropertyAssignment(title) && ts.isStringLiteralLike(title.initializer)
        ? title.initializer.text
        : undefined,
    subcomponents:
      subcomponents &&
      ts.isPropertyAssignment(subcomponents) &&
      ts.isObjectLiteralExpression(subcomponents.initializer)
        ? subcomponents.initializer.properties.flatMap((p) =>
            p.name && ts.isIdentifier(p.name) ? [p.name.text] : [],
          )
        : [],
    imports,
  }
}

/** PascalCase names a module exports itself: its components (constants and helpers are not). */
function exportedComponents(file: string): string[] {
  const names: string[] = []
  for (const statement of parse(file).statements) {
    const exported =
      ts.canHaveModifiers(statement) &&
      ts.getModifiers(statement)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (exported && ts.isFunctionDeclaration(statement) && statement.name) {
      names.push(statement.name.text)
    }
    if (exported && ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) names.push(declaration.name.text)
      }
    }
    if (
      ts.isExportDeclaration(statement) &&
      !statement.isTypeOnly &&
      !statement.moduleSpecifier &&
      statement.exportClause &&
      ts.isNamedExports(statement.exportClause)
    ) {
      for (const element of statement.exportClause.elements) {
        if (!element.isTypeOnly) names.push(element.name.text)
      }
    }
  }
  return names.filter((name) => /^[A-Z][a-z]/.test(name))
}

/** The sidebar categories: the `order` of the first `storySorts` entry in `.storybook/main.ts`. */
function sidebarCategories(): string[] {
  let order: string[] = []
  const visit = (node: ts.Node) => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'storySorts' &&
      ts.isArrayLiteralExpression(node.initializer)
    ) {
      const first = node.initializer.elements[0]
      const list =
        first && ts.isObjectLiteralExpression(first) ? property(first, 'order') : undefined
      if (list && ts.isPropertyAssignment(list) && ts.isArrayLiteralExpression(list.initializer)) {
        order = list.initializer.elements.flatMap((e) =>
          ts.isStringLiteralLike(e) ? [e.text] : [],
        )
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(parse(MAIN))
  return order
}

const isSource = (f: string) => f.endsWith('.tsx') && !/\.(stories|test)\.tsx$/.test(f)

const stories = listFiles(SRC, (f) => f.endsWith('.stories.tsx')).map(readStoryFile)
const categories = sidebarCategories()

const componentFiles = [
  ...listFiles(path.join(SRC, 'components', 'ui'), (f) => isSource(f) && !f.includes(path.sep)),
  ...listFiles(path.join(SRC, 'components', 'portal'), isSource),
]
const exported = new Map(
  componentFiles.flatMap((file) =>
    exportedComponents(file).map((name) => [name, relativeToSrc(file)] as const),
  ),
)

/** The component a page is named after: the last part of its title (not for set pages). */
function pageComponent(story: StoryFile): string | undefined {
  const parts = story.title?.split('/') ?? []
  return parts[0] && !SET_PAGES.has(parts[0]) ? parts.at(-1) : undefined
}

describe('Storybook catalogue', () => {
  it('reads the sidebar categories and the stories', () => {
    expect(categories.length).toBeGreaterThan(0)
    expect(stories.length).toBeGreaterThan(0)
    expect(exported.size).toBeGreaterThan(0)
  })

  it('titles every story <Category>/<ExportName>, with a sidebar category', () => {
    const problems: string[] = []
    for (const story of stories) {
      if (!story.title) {
        problems.push(`${story.file}: no literal \`title\` in its meta`)
        continue
      }
      const [category, ...rest] = story.title.split('/')
      if (!category || !categories.includes(category)) {
        problems.push(
          `${story.file}: "${story.title}" starts with "${category}", which is not a sidebar category (${categories.join(', ')})`,
        )
        continue
      }
      if (SET_PAGES.has(category)) continue
      const depth = category === 'Features' ? 2 : 1
      if (rest.length !== depth) {
        problems.push(
          `${story.file}: "${story.title}" should be ${category === 'Features' ? 'Features/<Area>/<ExportName>' : `${category}/<ExportName>`}`,
        )
        continue
      }
      const name = rest.at(-1)!
      if (!story.imports.has(name)) {
        problems.push(
          `${story.file}: "${story.title}" should end in the exact name of the component the story imports, not "${name}"`,
        )
      }
    }
    expect(problems).toEqual([])
  })

  it('gives every exported component a page, or lists it as a part of its parent page', () => {
    const covered = new Set(
      stories.flatMap((story) => [pageComponent(story) ?? [], ...story.subcomponents].flat()),
    )
    const toWrite = new Set(STORY_TO_WRITE)
    const problems: string[] = []
    for (const [name, file] of exported) {
      if (!covered.has(name) && !(name in NO_PAGE) && !toWrite.has(file)) {
        problems.push(
          `${name} (${file}) has no page: write a story titled <Category>/${name}, add it to its parent page's \`subcomponents\`, or list it in NO_PAGE or STORY_TO_WRITE`,
        )
      }
    }
    for (const name of Object.keys(NO_PAGE)) {
      if (covered.has(name)) problems.push(`${name} has a page now: take it off NO_PAGE`)
      else if (!exported.has(name))
        problems.push(`${name} is no longer exported: take it off NO_PAGE`)
    }
    for (const file of toWrite) {
      const names = [...exported].filter(([, f]) => f === file).map(([name]) => name)
      if (names.length === 0) {
        problems.push(`${file} exports no component: take it off STORY_TO_WRITE`)
      } else if (names.every((name) => covered.has(name))) {
        problems.push(`${file} has its story now: take it off STORY_TO_WRITE`)
      }
    }
    expect(problems).toEqual([])
  })
})
