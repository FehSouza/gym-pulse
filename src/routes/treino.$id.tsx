import { Outlet, createFileRoute, useRouterState } from '@tanstack/react-router'
import { Training } from '../pages'

export const Route = createFileRoute('/treino/$id')({
  validateSearch: (search: Record<string, unknown>) => ({
    openExercise:
      search.openExercise === undefined ? undefined : search.openExercise === true || search.openExercise === 'true',
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()
  const { openExercise } = Route.useSearch()
  const isPlayRouteActive = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId === '/treino/$id/play'),
  })

  if (isPlayRouteActive) return <Outlet />

  return <Training key={id} id={id} openExercise={openExercise} />
}
