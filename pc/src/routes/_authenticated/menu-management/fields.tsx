import { createFileRoute, redirect } from '@tanstack/react-router'
import { FieldsManagement } from '@/features/menu-management/fields'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated/menu-management/fields')({
  beforeLoad: () => {
    const { user } = useAuthStore.getState().auth
    const permissions = user?.permissions || []
    const isSuperAdmin =
      permissions.includes('*') ||
      user?.role === 'super_admin' ||
      user?.username === 'root'
    if (!isSuperAdmin && !permissions.includes('system:field:list')) {
      throw redirect({
        to: '/menu-management/users',
      })
    }
  },
  component: FieldsManagement,
})
