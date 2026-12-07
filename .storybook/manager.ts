import { addons } from 'storybook/manager-api'

import { brandTheme } from './theme'

addons.setConfig({
  theme: brandTheme,
  // Open on the page a newcomer needs first; folders start open so the catalogue reads as a map.
  sidebar: { showRoots: true },
})
