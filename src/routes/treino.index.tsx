import { createFileRoute } from '@tanstack/react-router'
import { Training } from '../pages'

export const Route = createFileRoute('/treino/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Training />
}
