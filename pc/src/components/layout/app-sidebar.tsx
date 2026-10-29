import { useState, useEffect, useMemo } from 'react'
import { useLayout } from '@/context/layout-provider'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar'
import {
  FolderTree,
  Users,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
  FileText,
  Megaphone,
  Compass,
  Crown,
  Receipt,
} from 'lucide-react'
import { sidebarData } from './data/sidebar-data'
import { NavGroup } from './nav-group'
import { NavUser } from './nav-user'
import { TeamSwitcher } from './team-switcher'
import { menusApi } from '@/lib/api-client'
import type { MenuItem } from '@/features/menu-management/menus/types'
import type { NavGroup as NavGroupProps } from './types'
import { useAuthStore } from '@/stores/auth-store'

const iconMap: Record<string, React.ElementType> = {
  FolderTree,
  Users,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
  Megaphone,
  Compass,
  Crown,
  Receipt,
  FileText,
}

// 静态路由与对应权限标识映射（用于兜底过滤）
const routePermissionMap: Record<string, string> = {
  '/marketing': 'marketing:view',
  '/products': 'product:view',
  '/members': 'member:view',
  '/billing': 'billing:view',
  '/menu-management/users': 'system:user:list',
  '/menu-management/menus': 'system:menu:list',
  '/menu-management/roles': 'system:role:list',
  '/menu-management/fields': 'system:field:list',
}

function hasPermission(permission?: string, userPermissions?: string[], isSuperAdmin?: boolean): boolean {
  if (isSuperAdmin) return true
  if (!permission) return true
  return !!userPermissions?.includes(permission)
}

function filterFallbackNavGroups(
  groups: NavGroupProps[],
  userPermissions?: string[],
  isSuperAdmin?: boolean
): NavGroupProps[] {
  if (isSuperAdmin) return groups

  return groups
    .map((group) => {
      const filteredItems = group.items
        .map((item) => {
          if ('items' in item && Array.isArray(item.items)) {
            const subItems = item.items.filter((sub) => {
              const perm = sub.url ? routePermissionMap[sub.url as string] : undefined
              return hasPermission(perm, userPermissions, isSuperAdmin)
            })
            if (subItems.length === 0) return null
            return {
              ...item,
              items: subItems,
            }
          }
          const itemUrl = 'url' in item && typeof item.url === 'string' ? item.url : undefined
          const perm = itemUrl ? routePermissionMap[itemUrl] : undefined
          return hasPermission(perm, userPermissions, isSuperAdmin) ? item : null
        })
        .filter(Boolean) as any[]

      return {
        ...group,
        items: filteredItems,
      }
    })
    .filter((g) => g.items.length > 0)
}

function transformServerMenusToNavGroups(
  serverMenus: MenuItem[],
  userPermissions?: string[],
  isSuperAdmin?: boolean
): NavGroupProps[] {
  if (!serverMenus || serverMenus.length === 0) {
    return filterFallbackNavGroups(sidebarData.navGroups, userPermissions, isSuperAdmin)
  }

  // 严格按权限过滤菜单树节点
  const filteredMenus = serverMenus
    .map((node) => {
      if (node.children && node.children.length > 0) {
        const allowedChildren = node.children.filter((child) =>
          hasPermission(child.permission || routePermissionMap[child.path], userPermissions, isSuperAdmin)
        )
        if (allowedChildren.length === 0) return null
        return {
          ...node,
          children: allowedChildren,
        }
      }
      if (hasPermission(node.permission || routePermissionMap[node.path], userPermissions, isSuperAdmin)) {
        return node
      }
      return null
    })
    .filter(Boolean) as MenuItem[]

  const items = filteredMenus.map((node) => {
    const IconComponent = (node.icon && iconMap[node.icon]) || FolderTree
    if (node.children && node.children.length > 0) {
      return {
        title: node.title,
        icon: IconComponent,
        items: node.children.map((child) => ({
          title: child.title,
          url: child.path,
          icon: (child.icon && iconMap[child.icon]) || FileText,
        })),
      }
    }
    return {
      title: node.title,
      url: node.path,
      icon: IconComponent,
    }
  })

  return [
    {
      title: '系统核心',
      items,
    },
  ]
}

export function AppSidebar() {
  const { collapsible, variant } = useLayout()
  const { auth } = useAuthStore()
  const currentUser = auth.user

  const permissions = currentUser?.permissions || []
  const isSuperAdmin =
    permissions.includes('*') ||
    currentUser?.role === 'super_admin' ||
    currentUser?.username === 'root'

  const [serverMenus, setServerMenus] = useState<MenuItem[]>([])

  useEffect(() => {
    menusApi
      .getSidebar()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setServerMenus(data)
        }
      })
      .catch((err) => {
        console.warn('动态加载服务端菜单失败，使用预置兜底:', err)
      })
  }, [])

  const navGroups = useMemo(() => {
    return transformServerMenusToNavGroups(serverMenus, permissions, isSuperAdmin)
  }, [serverMenus, permissions, isSuperAdmin])

  const displayUser = {
    name: currentUser?.name || currentUser?.username || '超级管理员',
    email: currentUser?.email || 'root@miyabi-japan.com',
    avatar: '/avatars/shadcn.jpg',
  }

  return (
    <Sidebar collapsible={collapsible} variant={variant}>
      <SidebarHeader>
        <TeamSwitcher teams={sidebarData.teams} />
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={displayUser} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
