import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { Project } from '@/db/types'
import { resetHomeSettings } from '@/features/tasks/home/home-settings-store'
import { useMessages } from '@/i18n/locale'
import { CompletedChartBlock, ProjectChartBlock } from './charts-section'
import { TableBlock } from './table-section'

interface CustomizeSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projects: readonly Project[]
}

export function CustomizeSheet({ open, onOpenChange, projects }: CustomizeSheetProps): ReactElement {
  const m = useMessages()
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-sm">
        <SheetHeader className="border-b">
          <SheetTitle>{m.customize.title}</SheetTitle>
          <SheetDescription>{m.customize.description}</SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4">
          <CompletedChartBlock />
          <ProjectChartBlock projects={projects} />
          <TableBlock />
        </div>
        <SheetFooter className="border-t">
          <Button variant="outline" onClick={resetHomeSettings}>
            {m.customize.reset}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
