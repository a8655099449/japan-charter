import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto.js'
import { UserEntity } from './entities/user.entity.js'

export interface UserItem {
  id: string
  username: string
  name: string
  phone: string
  email: string
  role: string
  roleName: string
  department: string
  status: 'active' | 'inactive' | 'pending'
  password?: string
  driverLicenseCertified?: boolean
  lastLoginAt: string
  createdAt: string
}

const ROLE_LABELS: Record<string, string> = {
  super_admin: '超级管理员',
  dispatch_manager: '调度主管',
  fleet_coordinator: '车队调度员',
  concierge_service: 'VIP 客服专员',
  finance_auditor: '财务出纳与对账',
  driver_lead: '金牌司导组长',
  kefu: '客服',
}

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>
  ) {}

  async onModuleInit() {
    const count = await this.userRepo.count()
    if (count === 0) {
      await this.userRepo.save([
        {
          id: 'USR-ROOT',
          username: 'root',
          name: '超级管理员 (Root)',
          phone: '+81 80-8888-9999',
          email: 'root@miyabi-japan.com',
          role: 'super_admin',
          roleName: '超级管理员',
          department: '雅行日本 · 总部最高权限中心',
          status: 'active',
          password: 'Root@Miyabi#2026!',
          driverLicenseCertified: false,
          lastLoginAt: '从未登录',
        },
        {
          id: 'USR-3856',
          username: 'kefu001',
          name: '客服001',
          phone: '17750594701',
          email: 'kefu001@qq.com',
          role: 'kefu',
          roleName: '客服',
          department: '客服部',
          status: 'active',
          password: 'Root@Miyabi#2026!',
          driverLicenseCertified: false,
          lastLoginAt: '从未登录',
        },
      ])
    }
  }

  private toItem(entity: UserEntity): UserItem {
    return {
      id: entity.id,
      username: entity.username,
      name: entity.name,
      phone: entity.phone,
      email: entity.email,
      role: entity.role,
      roleName: entity.roleName,
      department: entity.department,
      status: entity.status,
      password: entity.password,
      driverLicenseCertified: entity.driverLicenseCertified,
      lastLoginAt: entity.lastLoginAt || '从未登录',
      createdAt:
        entity.createdAt instanceof Date
          ? entity.createdAt.toISOString().split('T')[0]
          : String(entity.createdAt || '').split('T')[0],
    }
  }

  private validatePassword(password?: string) {
    if (!password) return
    const isComplex =
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)
    if (!isComplex) {
      throw new BadRequestException(
        '【安全规范】密码复杂度不足！必须同时包含大写字母、小写字母、数字及特殊符号，且长度不能少于 8 位'
      )
    }
  }

  async findAll(query?: string, role?: string, status?: string): Promise<UserItem[]> {
    const list = await this.userRepo.find({ order: { createdAt: 'DESC' } })
    return list
      .map((u) => this.toItem(u))
      .filter((u) => {
        const matchQ =
          !query ||
          u.name.toLowerCase().includes(query.toLowerCase()) ||
          u.username.toLowerCase().includes(query.toLowerCase()) ||
          u.phone.includes(query) ||
          u.department.toLowerCase().includes(query.toLowerCase())
        const matchRole = !role || role === 'all' || u.role === role
        const matchStatus = !status || status === 'all' || u.status === status
        return matchQ && matchRole && matchStatus
      })
  }

  async findOne(id: string): Promise<UserItem> {
    const user = await this.userRepo.findOne({ where: { id } })
    if (!user) throw new NotFoundException(`User with ID ${id} not found`)
    return this.toItem(user)
  }

  async create(dto: CreateUserDto): Promise<UserItem> {
    const exists = await this.userRepo.findOne({ where: { username: dto.username } })
    if (exists) {
      throw new BadRequestException(`账号用户名「${dto.username}」已存在，请更换`)
    }

    this.validatePassword(dto.password)

    const entity = this.userRepo.create({
      id: `USR-${Date.now().toString().slice(-4)}`,
      username: dto.username,
      name: dto.name,
      phone: dto.phone,
      email: dto.email || '',
      role: dto.role,
      roleName: ROLE_LABELS[dto.role] || dto.role,
      department: dto.department || '未分配部门',
      status: dto.status || 'active',
      password: dto.password,
      driverLicenseCertified: dto.driverLicenseCertified || false,
      lastLoginAt: '从未登录',
    })

    const saved = await this.userRepo.save(entity)
    return this.toItem(saved)
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserItem> {
    const user = await this.userRepo.findOne({ where: { id } })
    if (!user) throw new NotFoundException(`User with ID ${id} not found`)

    if (user.username === 'root' && dto.username !== 'root') {
      throw new BadRequestException('系统初始超管 root 账号禁止修改用户名')
    }

    if (dto.password) {
      this.validatePassword(dto.password)
    }

    Object.assign(user, {
      name: dto.name,
      phone: dto.phone,
      email: dto.email !== undefined ? dto.email : user.email,
      role: dto.role,
      roleName: ROLE_LABELS[dto.role] || dto.role,
      department: dto.department !== undefined ? dto.department : user.department,
      status: dto.status || user.status,
      driverLicenseCertified:
        dto.driverLicenseCertified !== undefined ? dto.driverLicenseCertified : user.driverLicenseCertified,
      ...(dto.password ? { password: dto.password } : {}),
    })

    const saved = await this.userRepo.save(user)
    return this.toItem(saved)
  }

  async delete(id: string): Promise<boolean> {
    const user = await this.userRepo.findOne({ where: { id } })
    if (!user) throw new NotFoundException(`User with ID ${id} not found`)
    if (user.username === 'root') {
      throw new BadRequestException('【保护机制】系统初始超级管理员 root 账号禁止被删除')
    }
    await this.userRepo.delete({ id })
    return true
  }

  async toggleStatus(id: string): Promise<UserItem> {
    const user = await this.userRepo.findOne({ where: { id } })
    if (!user) throw new NotFoundException(`User with ID ${id} not found`)
    if (user.username === 'root') {
      throw new BadRequestException('【保护机制】系统初始超级管理员 root 账号禁止被禁用')
    }
    user.status = user.status === 'active' ? 'inactive' : 'active'
    const saved = await this.userRepo.save(user)
    return this.toItem(saved)
  }

  async resetPassword(id: string, newPassword?: string): Promise<{ success: boolean; message: string; tempPass: string }> {
    const user = await this.userRepo.findOne({ where: { id } })
    if (!user) throw new NotFoundException(`User with ID ${id} not found`)
    const tempPass = newPassword || 'Root@Miyabi#2026!'
    this.validatePassword(tempPass)
    user.password = tempPass
    await this.userRepo.save(user)
    return {
      success: true,
      message: `用户 ${user.name} (${user.username}) 密码已重置`,
      tempPass,
    }
  }
}
