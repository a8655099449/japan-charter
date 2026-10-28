import { createFileRoute, redirect } from '@tanstack/react-router'
import { UsersManagement } from '@/features/menu-management/users'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated/menu-management/users')({
  beforeLoad: () => {
    const { user } = useAuthStore.getState().auth
    const permissions = user?.permissions || []
    const isSuperAdmin =
      permissions.includes('*') ||
      user?.role === 'super_admin' ||
      user?.username === 'root'
    if (!isSuperAdmin && !permissions.includes('system:user:list')) {
      throw redirect({
        to: '/sign-in',
      })
    }
  },
  component: UsersManagement,
})
