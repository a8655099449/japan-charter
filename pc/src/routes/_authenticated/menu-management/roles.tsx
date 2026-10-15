import { createFileRoute } from '@tanstack/react-router'
import { RolesManagement } from '@/features/menu-management/roles'

export const Route = createFileRoute('/_authenticated/menu-management/roles')({
  component: RolesManagement,
})
