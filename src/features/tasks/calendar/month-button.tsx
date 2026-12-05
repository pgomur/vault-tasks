import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface MonthButtonProps {
  date: string
  label: string
  name: string
  current: boolean
  thisMonth: boolean
  onGo: (date: string) => void
}

export function MonthButton({ date, label, name, current, thisMonth, onGo }: MonthButtonProps): ReactElement {
  const go = useCallback(() => {
    onGo(date)
  }, [onGo, date])
  return (
    <Button
      variant={current ? 'default' : 'ghost'}
      size="sm"
      onClick={go}
      aria-label={label}
      aria-current={current ? 'date' : undefined}
      className={cn('h-9', thisMonth && !current && 'text-brand font-semibold')}
    >
      {name}
    </Button>
  )
}
