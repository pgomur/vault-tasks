import { type ReactElement, useEffect, useMemo, useState } from 'react'
import { Field, FieldTitle } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import { formatBytes } from '@/features/tasks/detail/attachments/attachment-utils'
import { useMessages } from '@/i18n/locale'

interface Estimate {
  usage: number
  quota: number
}

const LOADING = <Skeleton className="h-4 w-40" />

function readEstimate(): Promise<Estimate | null> {
  if (!('estimate' in navigator.storage)) {
    return Promise.resolve(null)
  }
  return navigator.storage
    .estimate()
    .then((estimate) => (estimate.quota === undefined ? null : { usage: estimate.usage ?? 0, quota: estimate.quota }))
}

function UsageBar({ estimate }: { estimate: Estimate }): ReactElement {
  const width = useMemo(
    () => ({ width: `${Math.min(Math.max((estimate.usage / estimate.quota) * 100, 1), 100)}%` }),
    [estimate],
  )
  return (
    <span aria-hidden="true" className="bg-muted block h-1.5 w-full overflow-hidden rounded-full sm:w-72">
      <span className="bg-brand block h-full rounded-full" style={width} />
    </span>
  )
}

export function StorageUsageField(): ReactElement {
  const m = useMessages()
  const [estimate, setEstimate] = useState<Estimate | null | 'loading'>('loading')
  useEffect(() => {
    void readEstimate().then(setEstimate)
  }, [])
  const locale = m.dates.locale
  return (
    <Field orientation="responsive">
      <FieldTitle>{m.storage.storageUsed}</FieldTitle>
      <div className="text-muted-foreground flex flex-col gap-2 text-sm sm:items-end">
        {estimate === 'loading' ? LOADING : null}
        {estimate === null ? m.storage.storageUnknown : null}
        {estimate === 'loading' || estimate === null ? null : (
          <>
            <span>{m.storage.storageOf(formatBytes(estimate.usage, locale), formatBytes(estimate.quota, locale))}</span>
            <UsageBar estimate={estimate} />
          </>
        )}
      </div>
    </Field>
  )
}
