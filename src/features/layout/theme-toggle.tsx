import { Moon, Sun } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { setTheme, useTheme } from '@/lib/theme'

export function ThemeToggle(): ReactElement {
  const m = useMessages()
  const theme = useTheme()
  const toggle = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme])
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={theme === 'dark' ? m.theme.toLight : m.theme.toDark}
      className="text-muted-foreground size-11 lg:size-8"
    >
      {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  )
}
