'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ReactNode } from 'react'

/** Where the browser keeps the person's choice of light or dark; absent until they choose. */
export const THEME_STORAGE_KEY = 'mp-theme'

/**
 * Light or dark for the whole portal, mounted once in the root layout.
 *
 * With no choice saved, the portal follows the device's setting and keeps following it when it
 * changes. A choice made with `ThemeToggle` is kept in this browser and wins from then on. The
 * theme is the `dark` class on `<html>`, which switches the token values in
 * `tokens/theme.css`; no component reads the theme to pick a colour.
 *
 * The class is set by a small inline script before the first paint, so a dark reader never sees
 * a light flash. That script carries the request's nonce for the Content Security Policy.
 */
export function ThemeProvider({ children, nonce }: { children: ReactNode; nonce?: string }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey={THEME_STORAGE_KEY}
      // A theme change repaints every surface at once; without this each one would fade on
      // its own transition and the switch would smear.
      disableTransitionOnChange
      nonce={nonce}
    >
      {children}
    </NextThemesProvider>
  )
}
