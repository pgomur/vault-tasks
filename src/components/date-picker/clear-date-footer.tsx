import type { ReactElement, ReactNode } from 'react'
import { Button } from '@/components/ui/button'

export function ClearDateFooter({ onClear, children }: { onClear: () => void; children: ReactNode }): ReactElement {
  return (
    <div className="border-t p-2">
      <Button variant="ghost" size="sm" onClick={onClear} className="w-full">
        {children}
      </Button>
    </div>
  )
}
