import { Atom, BadgeCheck, ChevronDown, EyeOff, KeyRound, LockKeyhole } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { useMessages } from '@/i18n/locale'

type SecurityMessages = ReturnType<typeof useMessages>['vault']['security']

const ITEMS: ReadonlyArray<{ icon: LucideIcon; title: keyof SecurityMessages; body: keyof SecurityMessages }> = [
  { icon: LockKeyhole, title: 'cipher', body: 'cipherBody' },
  { icon: KeyRound, title: 'password', body: 'passwordBody' },
  { icon: Atom, title: 'recovery', body: 'recoveryBody' },
  { icon: EyeOff, title: 'privacy', body: 'privacyBody' },
  { icon: BadgeCheck, title: 'check', body: 'checkBody' },
]

export function SecurityCard(): ReactElement {
  const m = useMessages()
  const text = m.vault.security
  return (
    <Card className="gap-0 py-0 shadow-none">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-start gap-3 p-6 select-none [&::-webkit-details-marker]:hidden">
          <div className="flex flex-1 flex-col gap-1.5">
            <CardTitle>
              <h2>{text.title}</h2>
            </CardTitle>
            <CardDescription>{text.hint}</CardDescription>
          </div>
          <ChevronDown
            aria-hidden="true"
            className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="flex flex-col gap-4 px-6 pb-6">
          <dl className="flex flex-col gap-3">
            {ITEMS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-3">
                <Icon aria-hidden="true" className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <dt className="text-sm font-medium">{text[title]}</dt>
                  <dd className="text-muted-foreground text-sm">{text[body]}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground text-xs">{text.note}</p>
        </div>
      </details>
    </Card>
  )
}
