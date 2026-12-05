import type { ReactElement, ReactNode } from 'react'
import { useDocumentTitle } from '@/hooks/use-document-title'

export function PageShell({ title, children }: { title: string; children: ReactNode }): ReactElement {
  useDocumentTitle(title)
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-2 pb-32 lg:px-10 lg:py-8">
      <h1 className="text-3xl font-semibold tracking-tight lg:text-[26px]">{title}</h1>
      {children}
    </div>
  )
}
