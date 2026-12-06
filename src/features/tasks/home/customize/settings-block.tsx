import { type ReactElement, type ReactNode, useId } from 'react'

interface SettingsBlockProps {
  icon: ReactNode
  title: string
  description: string
  action?: (labelId: string) => ReactNode
  children?: ReactNode
}

export function SettingsBlock({ icon, title, description, action, children }: SettingsBlockProps): ReactElement {
  const labelId = useId()
  return (
    <section aria-labelledby={labelId} className="flex flex-col gap-5 rounded-xl border p-4">
      <header className="flex items-start gap-3">
        <span className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4">
          {icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 id={labelId} className="text-sm leading-tight font-semibold">
            {title}
          </h3>
          <p className="text-muted-foreground text-xs">{description}</p>
        </div>
        {action === undefined ? null : action(labelId)}
      </header>
      {children}
    </section>
  )
}
