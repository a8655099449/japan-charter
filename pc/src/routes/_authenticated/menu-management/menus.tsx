import { createFileRoute, redirect } from '@tanstack/react-router'
import { MenusManagement } from '@/features/menu-management/menus'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated/menu-management/menus')({
  beforeLoad: () => {
    const { user } = useAuthStore.getState().auth
    const permissions = user?.permissions || []
    const isSuperAdmin =
      permissions.includes('*') ||
      user?.role === 'super_admin' ||
      user?.username === 'root'
    if (!isSuperAdmin && !permissions.includes('system:menu:list')) {
      throw redirect({
        to: '/menu-management/users',
      })
    }
  },
  component: MenusManagement,
})
