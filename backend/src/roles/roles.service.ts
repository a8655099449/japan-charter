import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common'
import { CreateRoleDto, UpdateRoleDto } from './dto/create-role.dto.js'
import { MenusService } from '../menus/menus.service.js'
import type { MenuItem } from '../menus/menus.service.js'

import { UsersService } from '../users/users.service.js'

export interface RoleItem {
  id: string
  name: string
  code: string
  description: string
  dataScope: 'all' | 'branch' | 'personal'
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

@Injectable()
export class RolesService implements OnModuleInit {
  constructor(
    private readonly menusService: MenusService,
    private readonly usersService: UsersService,
  ) {}

  private roles: RoleItem[] = [
    {
      id: 'ROLE-001',
      name: '超级管理员 (Super Admin)',
      code: 'super_admin',
      description: '掌控中台全部权限、跨分支机构数据访问及权限下发，root 账号免鉴权拥有全部能力',
      dataScope: 'all',
      userCount: 1,
      permissions: [],
      createdAt: '2026-10-15',
      status: 'active',
    },
    {
      id: 'ROLE-002',
      name: '客服',
      code: 'kefu',
      description: '客服专员角色，仅负责用户查看与管理',
      dataScope: 'branch',
      userCount: 1,
      permissions: [
        'dashboard:view',
        'MENU-SYS',
        'system:user:list',
        'system:user:create',
        'system:user:edit',
        'system:user:delete',
        'system:user:reset',
      ],
      createdAt: '2026-10-15',
      status: 'active',
    },
  ]

  onModuleInit() {
    // 自动为内置超级管理员赋予当前菜单树中所有权限代码
    const allCodes = this.getAllMenuCodes(this.menusService.getTree())
    const superAdmin = this.roles.find((r) => r.code === 'super_admin')
    if (superAdmin) {
      superAdmin.permissions = allCodes
    }
  }

  private getAllMenuCodes(items: MenuItem[]): string[] {
    const codes: string[] = []
    const traverse = (list: MenuItem[]) => {
      for (const item of list) {
        codes.push(item.permission || item.id)
        if (item.children) traverse(item.children)
      }
    }
    traverse(items)
    return codes
  }

  findAll(query?: string): RoleItem[] {
    const users = this.usersService.findAll()
    const rolesWithCount = this.roles.map((r) => ({
      ...r,
      userCount: users.filter((u) => u.role === r.code).length,
    }))

    if (!query) return rolesWithCount
    const q = query.toLowerCase()
    return rolesWithCount.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q),
    )
  }

  findOne(id: string): RoleItem {
    const role = this.roles.find((r) => r.id === id)
    if (!role) throw new NotFoundException(`Role with ID ${id} not found`)
    const users = this.usersService.findAll()
    return {
      ...role,
      userCount: users.filter((u) => u.role === role.code).length,
    }
  }

  /**
   * 彻底打通：角色可分配的权限树直接源自当前系统真实维护的菜单树 (MenusService)
   * 菜单管理中新增/修改/删除目录、页面或按钮权限时，角色权限树 100% 实时同步！
   */
  getPermissionTree(): PermissionNode[] {
    const menus = this.menusService.getTree()
    const convertNode = (item: MenuItem): PermissionNode => ({
      id: item.id,
      label: item.title,
      code: item.permission || item.id,
      type: item.type,
      children:
        item.children && item.children.length > 0
          ? item.children.map(convertNode)
          : undefined,
    })
    return menus.map(convertNode)
  }

  create(dto: CreateRoleDto): RoleItem {
    if (this.roles.some((r) => r.code.toLowerCase() === dto.code.toLowerCase())) {
      throw new BadRequestException(`角色标识「${dto.code}」已存在，不可重复`)
    }
    const newRole: RoleItem = {
      id: `ROLE-00${this.roles.length + 1}`,
      name: dto.name,
      code: dto.code,
      description: dto.description,
      dataScope: dto.dataScope || 'all',
      userCount: 0,
      permissions: dto.permissions || [],
      createdAt: new Date().toISOString().split('T')[0],
      status: dto.status || 'active',
    }
    this.roles.push(newRole)
    return newRole
  }

  update(id: string, dto: UpdateRoleDto): RoleItem {
    const role = this.findOne(id)
    Object.assign(role, dto)
    return role
  }

  updatePermissions(id: string, permissions: string[]): RoleItem {
    const role = this.findOne(id)
    role.permissions = permissions
    return role
  }

  delete(id: string): boolean {
    const role = this.findOne(id)
    if (role.code === 'super_admin') {
      throw new BadRequestException('超级管理员内置角色禁止删除')
    }
    const currentUsers = this.usersService.findAll().filter((u) => u.role === role.code)
    if (currentUsers.length > 0) {
      throw new BadRequestException(`该角色当前仍关联 ${currentUsers.length} 位用户，请先解除关联`)
    }
    this.roles = this.roles.filter((r) => r.id !== id)
    return true
  }

  toggleStatus(id: string): RoleItem {
    const role = this.findOne(id)
    if (role.code === 'super_admin') {
      throw new BadRequestException('超级管理员内置角色禁止停用')
    }
    role.status = role.status === 'active' ? 'inactive' : 'active'
    return role
  }
}
