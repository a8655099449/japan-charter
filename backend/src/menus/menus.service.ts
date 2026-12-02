import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { CreateMenuDto, UpdateMenuDto } from './dto/create-menu.dto.js'
import { MenuEntity } from './entities/menu.entity.js'

export interface MenuItem {
  id: string
  title: string
  path: string
  component?: string
  icon?: string
  sort: number
  type: 'directory' | 'menu' | 'button'
  permission?: string
  visible: boolean
  keepAlive?: boolean
  parentId?: string | null
  children?: MenuItem[]
}

const DEFAULT_MENUS: MenuItem[] = [
  {
    id: 'MENU-SYS',
    title: '菜单管理',
    path: '/menu-management',
    icon: 'FolderTree',
    sort: 1,
    type: 'directory',
    visible: true,
    parentId: null,
    children: [
      {
        id: 'MENU-SYS-USERS',
        title: '用户管理',
        path: '/menu-management/users',
        component: '@/features/menu-management/users/index.tsx',
        icon: 'Users',
        sort: 1,
        type: 'menu',
        permission: 'system:user:list',
        visible: true,
        keepAlive: true,
        parentId: 'MENU-SYS',
        children: [
          { id: 'BTN-USER-CREATE', title: '新建用户', path: '', sort: 1, type: 'button', permission: 'system:user:create', visible: true, parentId: 'MENU-SYS-USERS' },
          { id: 'BTN-USER-EDIT', title: '编辑用户', path: '', sort: 2, type: 'button', permission: 'system:user:edit', visible: true, parentId: 'MENU-SYS-USERS' },
          { id: 'BTN-USER-DELETE', title: '删除用户', path: '', sort: 3, type: 'button', permission: 'system:user:delete', visible: true, parentId: 'MENU-SYS-USERS' },
          { id: 'BTN-USER-RESET', title: '重置密码', path: '', sort: 4, type: 'button', permission: 'system:user:reset', visible: true, parentId: 'MENU-SYS-USERS' },
        ],
      },
      {
        id: 'MENU-SYS-MENUS',
        title: '菜单管理',
        path: '/menu-management/menus',
        component: '@/features/menu-management/menus/index.tsx',
        icon: 'Menu',
        sort: 2,
        type: 'menu',
        permission: 'system:menu:list',
        visible: true,
        keepAlive: true,
        parentId: 'MENU-SYS',
        children: [
          { id: 'BTN-MENU-CREATE', title: '新建菜单节点', path: '', sort: 1, type: 'button', permission: 'system:menu:create', visible: true, parentId: 'MENU-SYS-MENUS' },
          { id: 'BTN-MENU-EDIT', title: '编辑菜单节点', path: '', sort: 2, type: 'button', permission: 'system:menu:edit', visible: true, parentId: 'MENU-SYS-MENUS' },
          { id: 'BTN-MENU-DELETE', title: '删除菜单节点', path: '', sort: 3, type: 'button', permission: 'system:menu:delete', visible: true, parentId: 'MENU-SYS-MENUS' },
        ],
      },
      {
        id: 'MENU-SYS-ROLES',
        title: '权限管理',
        path: '/menu-management/roles',
        component: '@/features/menu-management/roles/index.tsx',
        icon: 'ShieldCheck',
        sort: 3,
        type: 'menu',
        permission: 'system:role:list',
        visible: true,
        keepAlive: true,
        parentId: 'MENU-SYS',
        children: [
          { id: 'BTN-ROLE-CREATE', title: '新建角色', path: '', sort: 1, type: 'button', permission: 'system:role:create', visible: true, parentId: 'MENU-SYS-ROLES' },
          { id: 'BTN-ROLE-EDIT', title: '编辑角色', path: '', sort: 2, type: 'button', permission: 'system:role:edit', visible: true, parentId: 'MENU-SYS-ROLES' },
          { id: 'BTN-ROLE-AUTH', title: '配置菜单权限', path: '', sort: 3, type: 'button', permission: 'system:role:auth', visible: true, parentId: 'MENU-SYS-ROLES' },
          { id: 'BTN-ROLE-DELETE', title: '删除角色', path: '', sort: 4, type: 'button', permission: 'system:role:delete', visible: true, parentId: 'MENU-SYS-ROLES' },
        ],
      },
      {
        id: 'MENU-SYS-FIELDS',
        title: '字段管理',
        path: '/menu-management/fields',
        component: '@/features/menu-management/fields/index.tsx',
        icon: 'SlidersHorizontal',
        sort: 4,
        type: 'menu',
        permission: 'system:field:list',
        visible: true,
        keepAlive: true,
        parentId: 'MENU-SYS',
        children: [
          { id: 'BTN-FIELD-CREATE', title: '新建字典字段', path: '', sort: 1, type: 'button', permission: 'system:field:create', visible: true, parentId: 'MENU-SYS-FIELDS' },
          { id: 'BTN-FIELD-EDIT', title: '编辑字典字段', path: '', sort: 2, type: 'button', permission: 'system:field:edit', visible: true, parentId: 'MENU-SYS-FIELDS' },
          { id: 'BTN-FIELD-DELETE', title: '删除字典字段', path: '', sort: 3, type: 'button', permission: 'system:field:delete', visible: true, parentId: 'MENU-SYS-FIELDS' },
        ],
      },
    ],
  },
  {
    id: 'MENU-MARKETING',
    title: '营销配置',
    path: '/marketing',
    component: '@/features/marketing/index.tsx',
    icon: 'Megaphone',
    sort: 2,
    type: 'menu',
    permission: 'marketing:view',
    visible: true,
    keepAlive: true,
    parentId: null,
    children: [
      { id: 'BTN-MARKETING-EDIT', title: '修改营销配置', path: '', sort: 1, type: 'button', permission: 'marketing:edit', visible: true, parentId: 'MENU-MARKETING' },
    ],
  },
  {
    id: 'MENU-PRODUCTS',
    title: '商品管理',
    path: '/products',
    component: '@/features/products/index.tsx',
    icon: 'Compass',
    sort: 3,
    type: 'menu',
    permission: 'product:view',
    visible: true,
    keepAlive: true,
    parentId: null,
    children: [
      { id: 'BTN-PRODUCT-CREATE', title: '新增商品线路', path: '', sort: 1, type: 'button', permission: 'product:create', visible: true, parentId: 'MENU-PRODUCTS' },
      { id: 'BTN-PRODUCT-EDIT', title: '编辑商品线路', path: '', sort: 2, type: 'button', permission: 'product:edit', visible: true, parentId: 'MENU-PRODUCTS' },
      { id: 'BTN-PRODUCT-DELETE', title: '删除商品线路', path: '', sort: 3, type: 'button', permission: 'product:delete', visible: true, parentId: 'MENU-PRODUCTS' },
    ],
  },
  {
    id: 'MENU-MEMBERS',
    title: '会员管理',
    path: '/members',
    component: '@/features/members/index.tsx',
    icon: 'Crown',
    sort: 4,
    type: 'menu',
    permission: 'member:view',
    visible: true,
    keepAlive: true,
    parentId: null,
    children: [
      { id: 'BTN-MEMBER-RECHARGE', title: '会员充值', path: '', sort: 1, type: 'button', permission: 'member:recharge', visible: true, parentId: 'MENU-MEMBERS' },
      { id: 'BTN-MEMBER-RESET', title: '重置密码', path: '', sort: 2, type: 'button', permission: 'member:reset', visible: true, parentId: 'MENU-MEMBERS' },
    ],
  },
  {
    id: 'MENU-BILLING',
    title: '账单管理',
    path: '/billing',
    component: '@/features/billing/index.tsx',
    icon: 'Receipt',
    sort: 5,
    type: 'menu',
    permission: 'billing:view',
    visible: true,
    keepAlive: true,
    parentId: null,
    children: [
      { id: 'BTN-BILLING-REFUND', title: '充值退款', path: '', sort: 1, type: 'button', permission: 'billing:refund', visible: true, parentId: 'MENU-BILLING' },
    ],
  },
]

@Injectable()
export class MenusService implements OnModuleInit {
  constructor(
    @InjectRepository(MenuEntity)
    private readonly menuRepo: Repository<MenuEntity>
  ) {}

  async onModuleInit() {
    const count = await this.menuRepo.count()
    if (count === 0) {
      const flatRows: Partial<MenuEntity>[] = []
      const flatten = (nodes: MenuItem[]) => {
        for (const n of nodes) {
          flatRows.push({
            id: n.id,
            title: n.title,
            path: n.path || '',
            component: n.component || '',
            icon: n.icon || 'FileText',
            sort: n.sort ?? 1,
            type: n.type,
            permission: n.permission || '',
            visible: n.visible !== false,
            keepAlive: !!n.keepAlive,
            parentId: n.parentId || undefined,
          })
          if (n.children && n.children.length > 0) {
            flatten(n.children)
          }
        }
      }
      flatten(DEFAULT_MENUS)
      await this.menuRepo.save(flatRows)
    }
  }

  private buildTree(rows: MenuEntity[]): MenuItem[] {
    const map = new Map<string, MenuItem>()
    const roots: MenuItem[] = []

    const sorted = [...rows].sort((a, b) => a.sort - b.sort)
    for (const r of sorted) {
      map.set(r.id, {
        id: r.id,
        title: r.title,
        path: r.path || '',
        component: r.component || '',
        icon: r.icon || 'FileText',
        sort: r.sort,
        type: r.type,
        permission: r.permission || '',
        visible: r.visible,
        keepAlive: r.keepAlive,
        parentId: r.parentId || null,
      })
    }

    for (const r of sorted) {
      const node = map.get(r.id)!
      if (r.parentId && map.has(r.parentId)) {
        const parent = map.get(r.parentId)!
        parent.children = parent.children || []
        parent.children.push(node)
      } else {
        roots.push(node)
      }
    }

    return roots
  }

  private validateMenuConstraints(dto: {
    type: 'directory' | 'menu' | 'button'
    path?: string
    permission?: string
    parentId?: string | null
  }) {
    if (dto.type === 'button') {
      if (dto.path && dto.path.trim() !== '') {
        throw new BadRequestException(
          '【AI架构规范约束】按钮类型 (button) 严禁配置路由路径 (path)，按钮仅作为细粒度权限节点，不能被当成路由访问'
        )
      }
      if (!dto.permission || dto.permission.trim() === '') {
        throw new BadRequestException(
          '【AI架构规范约束】按钮类型 (button) 必须配置权限标识符 (permission)，例如 system:user:create'
        )
      }
      if (!dto.parentId) {
        throw new BadRequestException(
          '【AI架构规范约束】按钮类型必须归属于某个具体的菜单页面，不可创建为顶层孤儿节点'
        )
      }
    } else if (dto.type === 'menu') {
      if (!dto.path || !dto.path.trim().startsWith('/')) {
        throw new BadRequestException(
          '【AI架构规范约束】菜单类型 (menu) 必须配置以 / 开头的有效页面路由地址 (path)'
        )
      }
    }
  }

  async getTree(): Promise<MenuItem[]> {
    const rows = await this.menuRepo.find({ order: { sort: 'ASC' } })
    return this.buildTree(rows)
  }

  async getSidebarMenus(): Promise<MenuItem[]> {
    const tree = await this.getTree()
    const filterForSidebar = (nodes: MenuItem[]): MenuItem[] => {
      return nodes
        .filter((node) => node.type !== 'button' && node.visible !== false)
        .map((node) => ({
          ...node,
          children: node.children ? filterForSidebar(node.children) : undefined,
        }))
    }
    return filterForSidebar(tree)
  }

  async create(dto: CreateMenuDto): Promise<MenuItem> {
    this.validateMenuConstraints(dto)

    const entity = this.menuRepo.create({
      id: `MENU-${Date.now().toString().slice(-4)}`,
      title: dto.title,
      type: dto.type,
      path: dto.type === 'button' ? '' : dto.path || '',
      component: dto.component || '',
      icon: dto.icon || (dto.type === 'button' ? 'MousePointerClick' : 'FileText'),
      sort: dto.sort || 1,
      permission: dto.permission || '',
      visible: dto.visible !== undefined ? dto.visible : true,
      keepAlive: dto.keepAlive || false,
      parentId: dto.parentId || undefined,
    })

    const saved = await this.menuRepo.save(entity)
    return {
      ...saved,
      parentId: saved.parentId || null,
    }
  }

  async update(id: string, dto: UpdateMenuDto): Promise<MenuItem> {
    this.validateMenuConstraints(dto)

    const existing = await this.menuRepo.findOne({ where: { id } })
    if (!existing) throw new NotFoundException(`Menu with ID ${id} not found`)

    Object.assign(existing, {
      title: dto.title,
      type: dto.type,
      path: dto.type === 'button' ? '' : dto.path || '',
      component: dto.component || '',
      icon: dto.icon || existing.icon,
      sort: dto.sort !== undefined ? dto.sort : existing.sort,
      permission: dto.permission || '',
      visible: dto.visible !== undefined ? dto.visible : existing.visible,
      keepAlive: dto.keepAlive !== undefined ? dto.keepAlive : existing.keepAlive,
    })

    const saved = await this.menuRepo.save(existing)
    return {
      ...saved,
      parentId: saved.parentId || null,
    }
  }

  async delete(id: string): Promise<boolean> {
    const existing = await this.menuRepo.findOne({ where: { id } })
    if (!existing) throw new NotFoundException(`Menu with ID ${id} not found`)

    const allRows = await this.menuRepo.find()
    const idsToDelete = new Set<string>([id])
    let added = true
    while (added) {
      added = false
      for (const r of allRows) {
        if (r.parentId && idsToDelete.has(r.parentId) && !idsToDelete.has(r.id)) {
          idsToDelete.add(r.id)
          added = true
        }
      }
    }
    await this.menuRepo.delete(Array.from(idsToDelete))
    return true
  }

  async toggleVisible(id: string): Promise<MenuItem> {
    const existing = await this.menuRepo.findOne({ where: { id } })
    if (!existing) throw new NotFoundException(`Menu with ID ${id} not found`)
    existing.visible = !existing.visible
    const saved = await this.menuRepo.save(existing)
    return {
      ...saved,
      parentId: saved.parentId || null,
    }
  }
}
