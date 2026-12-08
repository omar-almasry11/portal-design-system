# Ensemble Member Portal design system

The token-driven React design system behind the Ensemble Member Portal, the platform Ensemble's
member travel agencies and advisors use every day, documented in Storybook. Every colour,
type style, space, corner and shadow is a named token in one file, every component uses only
those tokens, and every documented example runs as an automated browser test.

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix, Storybook 11, Vitest 4. In the
portal it sits on a Payload CMS for content and a Django API (`mp-core`) for data and permissions.

## What's inside

| Layer                                                                      | Count | Where                        |
| -------------------------------------------------------------------------- | ----- | ---------------------------- |
| Design tokens (colour, type, space, shape, motion), light and dark         | 343   | `tokens/theme.css`           |
| Base components (buttons, inputs, dialogs, menus, tables, tabs)            | 44    | `src/components/ui`          |
| Composed components (data tables and lists, a form engine, layouts, media) | 68    | `src/components/portal`      |
| Page patterns (page states, list page, record page, confirmation)          | 4     | `src/components/patterns`    |
| Written guides (tokens, colour, type, spacing, icons, accessibility)       | 11    | `src/components/foundations` |
| Documented pages with examples, each example a test                        | 121   | `*.stories.tsx`              |

Strings ship in English and French (`src/i18n/messages`). Icons are [Lucide](https://lucide.dev),
with a few action icons that morph to confirm a result ([Morphicons](https://www.npmjs.com/package/morphicons)).
Headings use Larken, the brand serif, from Ensemble's Adobe Fonts kit, which only serves
Ensemble's domains; elsewhere they fall back to Fraunces. Everything else is set in Inter.

The Ensemble and Member Portal names, logos, illustrations and photography belong to Ensemble
Travel Group and are shown here with permission; they are not licensed for reuse.

## Getting started

Needs Node 22 or later and pnpm 11.

```sh
pnpm install
pnpm storybook          # http://localhost:6006
```

| Command                        | What it does                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `pnpm storybook`               | Runs the documentation site                                                                                |
| `pnpm build-storybook`         | Builds it as a static site in `storybook-static/`                                                          |
| `pnpm test`                    | Runs the unit tests and every story as a browser test (needs `pnpm exec playwright install chromium` once) |
| `pnpm typecheck` / `pnpm lint` | TypeScript and ESLint                                                                                      |

## How the rules are kept

- **Tokens only.** Components name a role (`bg-surface-raised`, `text-heading-32`, `p-card`),
  never a raw value. The palette is private to the token file, so a re-theme changes which value
  a role points at and no component is touched.
- **Every component is documented.** `src/components/storybook-catalogue.test.ts` fails when an
  exported component has no Storybook page, or a page is filed under the wrong name.
- **Every example works.** Each story renders in a real browser in the test run, with its
  interaction test and an accessibility scan.
- **The docs follow the code.** The token reference pages read the live token file, so a token
  added or renamed without its page following fails the tests.

## Using it in another project

Set up Next.js and Tailwind CSS 4, then copy `tokens/theme.css`, `src/styles/globals.css`, the
folders under `src/components` and `src/lib` you need, and the matching dependencies from
`package.json`. Components that show text read it through
[next-intl](https://next-intl.dev), so wrap the app in its provider with the `Primitives`
messages.

## Publishing to Chromatic

`.github/workflows/chromatic.yml` publishes the Storybook to [Chromatic](https://www.chromatic.com)
on every push to `main` and gives each pull request a visual review. It skips itself until the
repository has a `CHROMATIC_PROJECT_TOKEN` secret.
