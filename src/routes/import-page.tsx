import type { ReactElement } from 'react'
import { PageShell } from './page-shell'

export function ImportPage(): ReactElement {
  return (
    <PageShell title="Importar">
      <p className="text-muted-foreground text-sm">La importación de ficheros .vtsk aún no está disponible.</p>
    </PageShell>
  )
}
