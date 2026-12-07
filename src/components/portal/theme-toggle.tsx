'use client'

import { Moon, Sun } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'

import { Button } from '@/components/ui/button'

import { portalNavTriggerClassName } from './portal-nav-styles'

/**
 * Switches the portal between light and dark.
 *
 * Until it is used, the portal follows the device's setting (`ThemeProvider`); a press chooses
 * the other mode and that choice is kept in this browser. Like `LanguageToggle`, it shows what
 * it switches *to*: a moon on the light portal, a sun on the dark one. The icons are swapped by
 * the `dark` class in CSS, not by state, so the server and the browser render the same markup
 * whatever the reader's theme.
 */
export function ThemeToggle() {
  const t = useTranslations('Shell')
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      className={`${portalNavTriggerClassName} size-11`}
      aria-label={t('themeToggle')}
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Moon className="size-6 dark:hidden" aria-hidden />
      <Sun className="hidden size-6 dark:block" aria-hidden />
    </Button>
  )
}
