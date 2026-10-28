import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto.js'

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

@Injectable()
export class UsersService {
  // 严格只保留唯一初始超管账号 root，强复杂度密码，其余账号全量由用户自建
  private users: UserItem[] = [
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
      lastLoginAt: '从未登录',
      createdAt: '2026-10-15',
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
      createdAt: '2026-10-15',
    },
  ]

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

  findAll(query?: string, role?: string, status?: string): UserItem[] {
    return this.users.filter((u) => {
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

  findOne(id: string): UserItem {
    const user = this.users.find((u) => u.id === id)
    if (!user) throw new NotFoundException(`User with ID ${id} not found`)
    return user
  }

  create(dto: CreateUserDto): UserItem {
    if (this.users.some((u) => u.username.toLowerCase() === dto.username.toLowerCase())) {
      throw new BadRequestException(`账号用户名「${dto.username}」已存在，请更换`)
    }

    // 强密码复杂度校验
    this.validatePassword(dto.password)

    const roleLabels: Record<string, string> = {
      super_admin: '超级管理员',
      dispatch_manager: '调度主管',
      fleet_coordinator: '车队调度员',
      concierge_service: 'VIP 客服专员',
      finance_auditor: '财务出纳与对账',
      driver_lead: '金牌司导组长',
      kefu: '客服',
    }

    const newUser: UserItem = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      username: dto.username,
      name: dto.name,
      phone: dto.phone,
      email: dto.email || '',
      role: dto.role, // 强制单选角色
      roleName: roleLabels[dto.role] || dto.role,
      department: dto.department || '未分配部门',
      status: dto.status || 'active',
      password: dto.password,
      driverLicenseCertified: dto.driverLicenseCertified || false,
      lastLoginAt: '从未登录',
      createdAt: new Date().toISOString().split('T')[0],
    }

    this.users.unshift(newUser)
    return newUser
  }

  update(id: string, dto: UpdateUserDto): UserItem {
    const user = this.findOne(id)
    if (user.username === 'root' && dto.username !== 'root') {
      throw new BadRequestException('系统初始超管 root 账号禁止修改用户名')
    }

    if (dto.password) {
      this.validatePassword(dto.password)
    }

    const roleLabels: Record<string, string> = {
      super_admin: '超级管理员',
      dispatch_manager: '调度主管',
      fleet_coordinator: '车队调度员',
      concierge_service: 'VIP 客服专员',
      finance_auditor: '财务出纳与对账',
      driver_lead: '金牌司导组长',
      kefu: '客服',
    }

    Object.assign(user, {
      name: dto.name,
      phone: dto.phone,
      email: dto.email !== undefined ? dto.email : user.email,
      role: dto.role, // 强制单选角色
      roleName: roleLabels[dto.role] || dto.role,
      department: dto.department !== undefined ? dto.department : user.department,
      status: dto.status || user.status,
      driverLicenseCertified: dto.driverLicenseCertified !== undefined ? dto.driverLicenseCertified : user.driverLicenseCertified,
      ...(dto.password ? { password: dto.password } : {}),
    })
    return user
  }

  delete(id: string): boolean {
    const user = this.findOne(id)
    if (user.username === 'root') {
      throw new BadRequestException('【保护机制】系统初始超级管理员 root 账号禁止被删除')
    }
    const index = this.users.findIndex((u) => u.id === id)
    this.users.splice(index, 1)
    return true
  }

  toggleStatus(id: string): UserItem {
    const user = this.findOne(id)
    if (user.username === 'root') {
      throw new BadRequestException('【保护机制】系统初始超级管理员 root 账号禁止被禁用')
    }
    user.status = user.status === 'active' ? 'inactive' : 'active'
    return user
  }

  resetPassword(id: string, newPassword?: string): { success: boolean; message: string; tempPass: string } {
    const user = this.findOne(id)
    const tempPass = newPassword || 'Root@Miyabi#2026!'
    this.validatePassword(tempPass)
    user.password = tempPass
    return {
      success: true,
      message: `用户 ${user.name} (${user.username}) 密码已重置`,
      tempPass,
    }
  }
}
