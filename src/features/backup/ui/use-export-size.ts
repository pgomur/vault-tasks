import { useEffect, useState } from 'react'
import type { ExportSummary } from '../data/export-summary'
import { measureExport } from '../data/export-size'

export function useExportSize(summary: ExportSummary | undefined): number | null {
  const [size, setSize] = useState<number | null>(null)
  useEffect(() => {
    let alive = summary !== undefined
    if (alive) {
      void measureExport().then((measured) => {
        if (alive) {
          setSize(measured)
        }
        return measured
      })
    }
    return () => {
      alive = false
    }
  }, [summary])
  return size
}
