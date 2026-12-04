import { ListChecks } from 'lucide-react'
import type { ReactElement } from 'react'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from '@/components/ui/empty'

export function TaskEmpty({ text }: { text: string }): ReactElement {
  return (
    <Empty className="flex-none border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ListChecks aria-hidden="true" />
        </EmptyMedia>
        <EmptyDescription>{text}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
