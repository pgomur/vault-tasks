import { createHashHistory, createRootRoute, createRoute, createRouter, redirect } from '@tanstack/react-router'
import { BackupsPage } from '@/routes/backups-page'
import { ImportPage } from '@/routes/import-page'
import { RootLayout } from '@/routes/root-layout'
import { SettingsPage } from '@/routes/settings/settings-page'
import {
  AllPage,
  CompletedPage,
  ProjectPage,
  HomePage,
  SearchPage,
  TagPage,
  TaskRoutePage,
  UpcomingPage,
} from '@/routes/view-pages'

const rootRoute = createRootRoute({ component: RootLayout })

const projectRoute = createRoute({ getParentRoute: () => rootRoute, path: '/project/$projectId' })
const tagRoute = createRoute({ getParentRoute: () => rootRoute, path: '/tag/$tag' })

const taskRoute = createRoute({ getParentRoute: () => rootRoute, path: '/tasks/$key' })

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/search',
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
taskRoute.update({
  component: () => {
    const params: unknown = taskRoute.useParams()
    return <TaskRoutePage params={params} />
  },
})
searchRoute.update({
  component: () => {
    const search: unknown = searchRoute.useSearch()
    return <SearchPage search={search} />
  },
})

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/calendar', component: UpcomingPage }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: '/upcoming',
    beforeLoad: () => redirect({ to: '/calendar', throw: true }),
  }),
  createRoute({ getParentRoute: () => rootRoute, path: '/all', component: AllPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/completed', component: CompletedPage }),
  projectRoute,
  tagRoute,
  searchRoute,
  taskRoute,
  createRoute({ getParentRoute: () => rootRoute, path: '/backups', component: BackupsPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/import', component: ImportPage }),
  createRoute({ getParentRoute: () => rootRoute, path: '/settings', component: SettingsPage }),
])

export const router = createRouter({ routeTree, history: createHashHistory() })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
