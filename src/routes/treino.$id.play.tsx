import { createFileRoute } from '@tanstack/react-router'
import { TrainingPlay } from '../pages'

export const Route = createFileRoute('/treino/$id/play')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()

  return <TrainingPlay id={id} />
}
