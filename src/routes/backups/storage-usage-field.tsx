import { type ReactElement, useEffect, useMemo, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { formatBytes } from '@/lib/format-bytes'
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
    <span aria-hidden="true" className="bg-muted block h-2 w-full overflow-hidden rounded-full">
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
  const ready = estimate !== 'loading' && estimate !== null
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{m.storage.storageUsed}</span>
        <div className="text-muted-foreground text-sm tabular-nums">
          {estimate === 'loading' ? LOADING : null}
          {estimate === null ? m.storage.storageUnknown : null}
          {ready ? m.storage.storageOf(formatBytes(estimate.usage, locale), formatBytes(estimate.quota, locale)) : null}
        </div>
      </div>
      {ready ? <UsageBar estimate={estimate} /> : null}
    </div>
  )
}
