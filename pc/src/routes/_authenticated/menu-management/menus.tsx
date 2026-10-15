import { createFileRoute } from '@tanstack/react-router'
import { MenusManagement } from '@/features/menu-management/menus'

export const Route = createFileRoute('/_authenticated/menu-management/menus')({
  component: MenusManagement,
})
