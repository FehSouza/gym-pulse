import { createFileRoute } from '@tanstack/react-router'
import { AddTraining } from '../pages'

export const Route = createFileRoute('/cadastrar-treino/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()

  return <AddTraining id={id} />
}
