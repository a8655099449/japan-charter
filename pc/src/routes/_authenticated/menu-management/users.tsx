import { createFileRoute } from '@tanstack/react-router'
import { UsersManagement } from '@/features/menu-management/users'

export const Route = createFileRoute('/_authenticated/menu-management/users')({
  component: UsersManagement,
})
