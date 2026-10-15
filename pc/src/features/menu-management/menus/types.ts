export type MenuType = 'directory' | 'menu' | 'button'

export interface MenuItem {
  id: string
  title: string
  path: string
  component?: string
  icon?: string
  sort: number
  type: MenuType
  permission?: string
  visible: boolean
  keepAlive?: boolean
  parentId?: string | null
  children?: MenuItem[]
}
