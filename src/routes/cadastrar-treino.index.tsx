import { createFileRoute } from '@tanstack/react-router'
import { AddTraining } from '../pages'

export const Route = createFileRoute('/cadastrar-treino/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <AddTraining />
}
