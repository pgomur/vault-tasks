import { createHashHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { BackupsPage } from '@/routes/backups-page'
import { ImportPage } from '@/routes/import-page'
import { RootLayout } from '@/routes/root-layout'
import { SettingsPage } from '@/routes/settings-page'
import { AllPage, DonePage, ProjectPage, SearchPage, TagPage, TodayPage, UpcomingPage } from '@/routes/view-pages'

const rootRoute = createRootRoute({ component: RootLayout })

const projectRoute = createRoute({ getParentRoute: () => rootRoute, path: '/proyecto/$projectId' })
const tagRoute = createRoute({ getParentRoute: () => rootRoute, path: '/etiqueta/$tag' })

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/buscar',
  validateSearch: (search: Record<string, unknown>): { q: string } => ({
    q: typeof search.q === 'string' ? search.q : '',
  }),
})

projectRoute.update({
  component: () => {
    const params: unknown = projectRoute.useParams()
    return <ProjectPage params={params} />
  },
})
tagRoute.update({
  component: () => {
    const params: unknown = tagRoute.useParams()
    return <TagPage params={params} />
  },
})
searchRoute.update({
  component: () => {
    const search: unknown = searchRoute.useSearch()
    return <SearchPage search={search} />
  },
})

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: '/', component: TodayPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/proximas', component: UpcomingPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/todas', component: AllPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/completadas', component: DonePage }),
  projectRoute,
  tagRoute,
  searchRoute,
  createRoute({ getParentRoute: () => rootRoute, path: '/copias', component: BackupsPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/importar', component: ImportPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/ajustes', component: SettingsPage }),
])

export const router = createRouter({ routeTree, history: createHashHistory() })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
