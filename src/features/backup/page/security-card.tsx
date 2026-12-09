import { Atom, BadgeCheck, EyeOff, KeyRound, LockKeyhole } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle>
          <h2>{text.title}</h2>
        </CardTitle>
        <CardDescription>{text.hint}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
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
      </CardContent>
    </Card>
  )
}
