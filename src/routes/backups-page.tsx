import { Link } from '@tanstack/react-router'
import type { ReactElement } from 'react'
import { PageShell } from './page-shell'

export function BackupsPage(): ReactElement {
  return (
    <PageShell title="Copias de seguridad">
      <p className="text-muted-foreground text-sm">
        La exportación cifrada a ficheros .vtsk aún no está disponible. Mientras tanto, tus datos solo viven en este
        navegador.
      </p>
      <Link to="/importar" className="text-sm underline underline-offset-4">
        Ir a importar
      </Link>
    </PageShell>
  )
}
