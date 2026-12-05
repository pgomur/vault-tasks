import { ArrowLeft, SearchX } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useMessages } from '@/i18n/locale'

export function TaskNotFound({ onBack }: { onBack: () => void }): ReactElement {
  const m = useMessages()
  useDocumentTitle(m.taskPage.notFound)
  return (
    <Empty className="mx-auto max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchX aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{m.taskPage.notFound}</EmptyTitle>
        <EmptyDescription>{m.taskPage.notFoundHint}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          {m.taskPage.back}
        </Button>
      </EmptyContent>
    </Empty>
  )
}
