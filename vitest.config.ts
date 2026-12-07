import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'

import { playwright } from '@vitest/browser-playwright'

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url))

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  resolve: {
    alias: {
      // Mirrors tsconfig.json's "@/*" path so unit tests can import real (non-type-only)
      // modules through the same alias app code uses, without adding a new dependency.
      '@': path.join(dirname, 'src'),
    },
  },
  test: {
    // Coverage for the unit project only: Storybook browser tests cover rendering, not lines.
    // Every source file counts, not just the ones a test happens to import, so an untested
    // module lowers the number instead of hiding from it.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.stories.{ts,tsx}',
        'src/**/*.d.ts',
        'src/stories/**',
      ],
      reportsDirectory: 'coverage',
    },
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        extends: true,
        test: {
          name: 'unit',
          // Node by default; a component test opts into a DOM with a
          // `// @vitest-environment jsdom` docblock, so pure-logic tests stay fast.
          environment: 'node',
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['src/**/*.stories.*'],
          // Node 25+ turns its own `localStorage` global on by default, which hides jsdom's
          // `window.localStorage` (undefined without `--localstorage-file`). Turning Node's
          // storage off keeps jsdom's on every Node version.
          execArgv: ['--no-experimental-webstorage'],
        },
      },
    ],
  },
})
