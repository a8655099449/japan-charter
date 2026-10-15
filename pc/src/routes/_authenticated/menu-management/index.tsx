import { createFileRoute } from '@tanstack/react-router'
import { MenuManagementOverview } from '@/features/menu-management'

export const Route = createFileRoute('/_authenticated/menu-management/')({
  component: MenuManagementOverview,
})
