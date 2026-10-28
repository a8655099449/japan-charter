import { createFileRoute, redirect } from '@tanstack/react-router'
import { RolesManagement } from '@/features/menu-management/roles'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated/menu-management/roles')({
  beforeLoad: () => {
    const { user } = useAuthStore.getState().auth
    const permissions = user?.permissions || []
    const isSuperAdmin =
      permissions.includes('*') ||
      user?.role === 'super_admin' ||
      user?.username === 'root'
    if (!isSuperAdmin && !permissions.includes('system:role:list')) {
      throw redirect({
        to: '/menu-management/users',
      })
    }
  },
  component: RolesManagement,
})
