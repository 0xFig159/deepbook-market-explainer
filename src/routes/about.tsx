import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: () => { throw redirect({ to: '/' }) },
})
