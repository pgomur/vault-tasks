import { createHashHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { ImportPage } from '@/routes/import-page'
import { RootLayout } from '@/routes/root-layout'
import { SettingsPage } from '@/routes/settings-page'
import { TasksPage } from '@/routes/tasks-page'

const rootRoute = createRootRoute({ component: RootLayout })

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: '/', component: TasksPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/importar', component: ImportPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/ajustes', component: SettingsPage }),
])

export const router = createRouter({ routeTree, history: createHashHistory() })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
