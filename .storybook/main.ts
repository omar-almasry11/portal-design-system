import type { StorybookConfig } from '@storybook/nextjs-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    '@chromatic-com/storybook',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
    '@storybook/addon-mcp',
  ],
  framework: '@storybook/nextjs-vite',
  // Explicit rather than relying on the framework default: `CountryFlag` loads its SVGs
  // from `/flags/*.svg` in `public/`, and a story that silently 404s them would still
  // pass its assertions while Chromatic snapshotted broken images.
  // `./assets` holds the placeholder logo files Storybook's own UI shows (sidebar, tab icon).
  staticDirs: ['../public', { from: './assets', to: '/storybook-assets' }],
  // The sidebar's categories, in this order. A story's
  // title is `<Category>/<ExactExportName>`; `src/components/storybook-catalogue.test.ts`
  // fails on a title outside these categories, and reads this list statically, so it stays a
  // literal here. Pages sort A–Z within a category; stories keep their file order.
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'Getting Started',
        [
          'Introduction',
          'Problems it solves',
          'How tokens work',
          'Accessibility',
          'Component status',
          "What's new",
        ],
        'Foundations',
        [
          'Colour',
          ['Palette', 'Applying colour', 'Contrast audit'],
          'Typography',
          ['Applying typography', 'Type scale'],
          'Spacing & layout',
          ['Applying spacing', 'Layout roles'],
          'Icons',
          ['Using icons', 'Morphing icons'],
          'Grids',
          'Logos',
        ],
        'Tokens',
        ['Colour', 'Typography', 'Spacing'],
        'Action',
        'Container',
        'Content',
        'Feedback & Status',
        ['Choosing a message'],
        'Form Controls',
        'Forms',
        'Layout',
        'Navigation',
        'Overlay',
        'Table & List',
        'Patterns',
        'Features',
      ],
    },
  ],
}
export default config
