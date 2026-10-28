export type DataScope = 'all' | 'branch' | 'personal'

export interface RoleItem {
  id: string
  name: string
  code: string
  description: string
  dataScope?: DataScope
  userCount: number
  permissions: string[]
  createdAt: string
  status: 'active' | 'inactive'
}

export interface PermissionNode {
  id: string
  label: string
  code: string
  type?: 'directory' | 'menu' | 'button'
  children?: PermissionNode[]
}
