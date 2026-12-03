import { Monitor, Moon, Sun } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useMessages } from '@/i18n/locale'
import { isThemePreference, setThemePreference, useThemePreference } from '@/lib/theme'

export function ThemeSelect({ labelledBy }: { labelledBy: string }): ReactElement {
  const m = useMessages()
  const preference = useThemePreference()
  const onValueChange = useCallback((value: string) => {
    if (isThemePreference(value)) {
      setThemePreference(value)
    }
  }, [])
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={preference}
      onValueChange={onValueChange}
      aria-labelledby={labelledBy}
      className="w-full sm:w-72"
    >
      <ToggleGroupItem value="light" className="flex-1">
        <Sun aria-hidden="true" />
        {m.theme.light}
      </ToggleGroupItem>
      <ToggleGroupItem value="dark" className="flex-1">
        <Moon aria-hidden="true" />
        {m.theme.dark}
      </ToggleGroupItem>
      <ToggleGroupItem value="system" className="flex-1">
        <Monitor aria-hidden="true" />
        {m.theme.system}
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
