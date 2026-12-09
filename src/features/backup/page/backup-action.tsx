import type { ReactElement, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface BackupActionProps {
  icon: ReactNode
  title: string
  body: string
  onClick: () => void
}

export function BackupAction({ icon, title, body, onClick }: BackupActionProps): ReactElement {
  return (
    <Card className="py-4 shadow-none">
      <CardContent className="flex flex-col gap-3 px-4 sm:flex-row sm:items-center">
        <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-full">
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium">{title}</span>
          <span className="text-muted-foreground text-sm">{body}</span>
        </span>
        <Button variant="outline" onClick={onClick} className="sm:w-28">
          {title}
        </Button>
      </CardContent>
    </Card>
  )
}
