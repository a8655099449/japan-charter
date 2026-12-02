import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { CreateRoleDto, UpdateRoleDto } from './dto/create-role.dto.js'
import { MenusService } from '../menus/menus.service.js'
import type { MenuItem } from '../menus/menus.service.js'
import { UsersService } from '../users/users.service.js'
import { RoleEntity } from './entities/role.entity.js'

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
    @InjectRepository(RoleEntity)
    private readonly roleRepo: Repository<RoleEntity>,
    private readonly menusService: MenusService,
    private readonly usersService: UsersService
  ) {}

  async onModuleInit() {
    const count = await this.roleRepo.count()
    const tree = await this.menusService.getTree()
    const allCodes = this.getAllMenuCodes(tree)

    if (count === 0) {
      await this.roleRepo.save([
        {
          id: 'ROLE-001',
          name: '超级管理员 (Super Admin)',
          code: 'super_admin',
          description: '掌控中台全部权限、跨分支机构数据访问及权限下发，root 账号免鉴权拥有全部能力',
          dataScope: 'all',
          userCount: 1,
          permissions: allCodes,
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
          status: 'active',
        },
      ])
    } else {
      const superAdmin = await this.roleRepo.findOne({ where: { code: 'super_admin' } })
      if (superAdmin && (!superAdmin.permissions || superAdmin.permissions.length === 0)) {
        superAdmin.permissions = allCodes
        await this.roleRepo.save(superAdmin)
      }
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

  private toItem(entity: RoleEntity, userCount: number): RoleItem {
    return {
      id: entity.id,
      name: entity.name,
      code: entity.code,
      description: entity.description,
      dataScope: entity.dataScope,
      userCount,
      permissions: entity.permissions || [],
      createdAt:
        entity.createdAt instanceof Date
          ? entity.createdAt.toISOString().split('T')[0]
          : String(entity.createdAt || '').split('T')[0],
      status: entity.status,
    }
  }

  async findAll(query?: string): Promise<RoleItem[]> {
    const [roles, users] = await Promise.all([
      this.roleRepo.find({ order: { createdAt: 'ASC' } }),
      this.usersService.findAll(),
    ])
    const rolesWithCount = roles.map((r) =>
      this.toItem(r, users.filter((u) => u.role === r.code).length)
    )

    if (!query) return rolesWithCount
    const q = query.toLowerCase()
    return rolesWithCount.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    )
  }

  async findOne(id: string): Promise<RoleItem> {
    const role = await this.roleRepo.findOne({ where: { id } })
    if (!role) throw new NotFoundException(`Role with ID ${id} not found`)
    const users = await this.usersService.findAll()
    return this.toItem(role, users.filter((u) => u.role === role.code).length)
  }

  async getPermissionTree(): Promise<PermissionNode[]> {
    const menus = await this.menusService.getTree()
    const convertNode = (item: MenuItem): PermissionNode => ({
      id: item.id,
      label: item.title,
      code: item.permission || item.id,
      type: item.type,
      children: item.children && item.children.length > 0 ? item.children.map(convertNode) : undefined,
    })
    return menus.map(convertNode)
  }

  async create(dto: CreateRoleDto): Promise<RoleItem> {
    const existing = await this.roleRepo.findOne({ where: { code: dto.code } })
    if (existing) {
      throw new BadRequestException(`角色标识「${dto.code}」已存在，不可重复`)
    }
    const count = await this.roleRepo.count()
    const entity = this.roleRepo.create({
      id: `ROLE-${String(count + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
      name: dto.name,
      code: dto.code,
      description: dto.description,
      dataScope: dto.dataScope || 'all',
      userCount: 0,
      permissions: dto.permissions || [],
      status: dto.status || 'active',
    })
    const saved = await this.roleRepo.save(entity)
    return this.toItem(saved, 0)
  }

  async update(id: string, dto: UpdateRoleDto): Promise<RoleItem> {
    const role = await this.roleRepo.findOne({ where: { id } })
    if (!role) throw new NotFoundException(`Role with ID ${id} not found`)
    Object.assign(role, dto)
    const saved = await this.roleRepo.save(role)
    const users = await this.usersService.findAll()
    return this.toItem(saved, users.filter((u) => u.role === saved.code).length)
  }

  async updatePermissions(id: string, permissions: string[]): Promise<RoleItem> {
    const role = await this.roleRepo.findOne({ where: { id } })
    if (!role) throw new NotFoundException(`Role with ID ${id} not found`)
    role.permissions = permissions
    const saved = await this.roleRepo.save(role)
    const users = await this.usersService.findAll()
    return this.toItem(saved, users.filter((u) => u.role === saved.code).length)
  }

  async delete(id: string): Promise<boolean> {
    const role = await this.roleRepo.findOne({ where: { id } })
    if (!role) throw new NotFoundException(`Role with ID ${id} not found`)
    if (role.code === 'super_admin') {
      throw new BadRequestException('超级管理员内置角色禁止删除')
    }
    const users = await this.usersService.findAll()
    const currentUsers = users.filter((u) => u.role === role.code)
    if (currentUsers.length > 0) {
      throw new BadRequestException(`该角色当前仍关联 ${currentUsers.length} 位用户，请先解除关联`)
    }
    await this.roleRepo.delete({ id })
    return true
  }

  async toggleStatus(id: string): Promise<RoleItem> {
    const role = await this.roleRepo.findOne({ where: { id } })
    if (!role) throw new NotFoundException(`Role with ID ${id} not found`)
    if (role.code === 'super_admin') {
      throw new BadRequestException('超级管理员内置角色禁止停用')
    }
    role.status = role.status === 'active' ? 'inactive' : 'active'
    const saved = await this.roleRepo.save(role)
    const users = await this.usersService.findAll()
    return this.toItem(saved, users.filter((u) => u.role === saved.code).length)
  }
}
