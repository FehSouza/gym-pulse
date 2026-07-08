import { createFileRoute } from '@tanstack/react-router'
import { Home as HomePage } from '../pages'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return <HomePage />
}
