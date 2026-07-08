import { createFileRoute } from '@tanstack/react-router'
import { AddExercise } from '../pages'

export const Route = createFileRoute('/cadastrar-exercicio')({
  component: RouteComponent,
})

function RouteComponent() {
  return <AddExercise />
}
