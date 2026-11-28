import type { ReactElement } from 'react'
import { Link, Outlet } from '@tanstack/react-router'
import { ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

const navLink = 'rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground'
const navActive = { className: 'bg-accent text-foreground' }
const exactMatch = { exact: true }

export function RootLayout(): ReactElement {
  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col px-4">
      <header className="flex items-center justify-between border-b py-3">
        <span className="font-semibold">vault-tasks</span>
        <nav className="flex items-center gap-1">
          <Link to="/" className={navLink} activeProps={navActive} activeOptions={exactMatch}>
            Tareas
          </Link>
          <Link to="/importar" className={navLink} activeProps={navActive}>
            Importar
          </Link>
          <Link to="/ajustes" className={navLink} activeProps={navActive}>
            Ajustes
          </Link>
          <AboutDialog />
        </nav>
      </header>
      <main className="flex-1 py-6">
        <Outlet />
      </main>
    </div>
  )
}

function AboutDialog(): ReactElement {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Acerca de vault-tasks">
          <ShieldCheck />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Acerca de vault-tasks</DialogTitle>
          <DialogDescription>
            Tus datos viven solo en este navegador. La app no hace peticiones de red. Exporta a un fichero .vtsk cifrado
            para hacer copias de seguridad o pasar datos a otro dispositivo.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}
