import {
  Controller,
  Post,
  Put,
  Get,
  Body,
  Query,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { UsersService } from '../users/users.service.js'
import { RolesService } from '../roles/roles.service.js'
import { WalletService } from '../wallet/wallet.service.js'

import { IsString, IsNotEmpty, IsOptional, IsEmail } from 'class-validator'

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  username: string

  @IsString()
  @IsNotEmpty()
  password: string
}

export class SendCodeDto {
  @IsEmail({}, { message: '请输入正确的邮箱格式' })
  @IsNotEmpty({ message: '邮箱地址不能为空' })
  email: string

  @IsString()
  @IsOptional()
  scene?: string
}

export class RegisterEmailDto {
  @IsEmail({}, { message: '请输入正确的邮箱格式' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string

  @IsString()
  @IsNotEmpty({ message: '验证码不能为空' })
  code: string

  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  password: string

  @IsString()
  @IsOptional()
  nickname?: string

  @IsString()
  @IsOptional()
  avatar?: string

  @IsString()
  @IsOptional()
  inviteCode?: string
}

export class LoginEmailDto {
  @IsEmail({}, { message: '请输入正确的邮箱格式' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string

  @IsString()
  @IsNotEmpty({ message: '密码不能为空' })
  password: string
}

export class LoginEmailCodeDto {
  @IsEmail({}, { message: '请输入正确的邮箱格式' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string

  @IsString()
  @IsNotEmpty({ message: '验证码不能为空' })
  code: string
}

export class ResetPasswordDto {
  @IsEmail({}, { message: '请输入正确的邮箱格式' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string

  @IsString()
  @IsNotEmpty({ message: '验证码不能为空' })
  code: string

  @IsString()
  @IsNotEmpty({ message: '新密码不能为空' })
  newPassword: string
}

export class UpdateProfileDto {
  @IsString()
  @IsNotEmpty({ message: '会员用户ID不能为空' })
  userId: string

  @IsString()
  @IsOptional()
  nickname?: string

  @IsString()
  @IsOptional()
  avatar?: string

  @IsString()
  @IsOptional()
  password?: string

  @IsString()
  @IsOptional()
  oldPassword?: string
}

@ApiTags('认证与登录')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
    private readonly walletService: WalletService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '系统后台账号与密码登录' })
  async login(@Body() body: LoginDto) {
    const { username, password } = body
    if (!username || !password) {
      throw new UnauthorizedException('请输入登录账号与密码')
    }

    const users = await this.usersService.findAll()
    const user = users.find((u) => u.username.toLowerCase() === username.trim().toLowerCase())

    if (!user || user.password !== password) {
      throw new UnauthorizedException('账号或密码错误')
    }

    if (user.status === 'inactive') {
      throw new ForbiddenException('该账号已被系统管理员禁用，请联系超级管理员')
    }

    // 动态提取角色绑定权限与角色展示名
    let permissions: string[] = []
    let roleName = user.roleName

    const roles = await this.rolesService.findAll()
    const role = roles.find((r) => r.code === user.role)
    if (role) {
      roleName = role.name
      permissions = role.permissions || []
    }

    if (user.role === 'super_admin' || user.username === 'root') {
      permissions = ['*']
    }

    return {
      accessToken: `token_${user.username}_${Date.now()}`,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        roleName: roleName,
        department: user.department,
        email: user.email,
        permissions,
      },
    }
  }

  @Post('send-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发送邮箱安全验证码' })
  async sendCode(@Body() body: SendCodeDto) {
    return await this.walletService.sendEmailCode(body.email, body.scene || 'auth')
  }

  @Post('register-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '邮箱极速注册 ➔ 自动登录 ➔ 生成会员档案' })
  registerEmail(@Body() body: RegisterEmailDto) {
    const isValidCode = this.walletService.verifyEmailCode(body.email, body.code)
    if (!isValidCode) {
      throw new BadRequestException('邮箱验证码错误或已失效，请重新获取')
    }

    const member = this.walletService.registerWithEmail({
      email: body.email,
      password: body.password,
      nickname: body.nickname,
      avatar: body.avatar,
    })

    // 若注册时填入了邀请码，进行新会员注册专属绑定
    if (body.inviteCode && body.inviteCode.trim()) {
      try {
        this.walletService.bindInviteCode(member.userId, body.inviteCode.trim(), true)
      } catch (e) {}
    }

    return {
      success: true,
      message: '恭喜！注册成功，已为您自动登录并生成黑金会籍卡',
      accessToken: `token_mbr_${member.userId}_${Date.now()}`,
      user: {
        id: member.userId,
        userId: member.userId,
        username: member.username,
        name: member.userName,
        nickname: member.userName,
        email: member.email,
        avatar: member.avatar,
        role: 'member',
        roleName: member.tierName,
        isVip: true,
        openid: member.openid || '',
      },
      member,
    }
  }

  @Post('login-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '邮箱 + 密码常规登录' })
  loginEmail(@Body() body: LoginEmailDto) {
    const member = this.walletService.findMemberByEmail(body.email)
    if (!member || member.password !== body.password) {
      throw new UnauthorizedException('邮箱或登录密码错误，请核对后再试')
    }
    if (member.status === 'inactive') {
      throw new ForbiddenException('该会员账号已被冻结，请联系客服管家')
    }

    return {
      success: true,
      message: `欢迎回来，尊贵会员 ${member.userName}！`,
      accessToken: `token_mbr_${member.userId}_${Date.now()}`,
      user: {
        id: member.userId,
        userId: member.userId,
        username: member.username,
        name: member.userName,
        nickname: member.userName,
        email: member.email,
        avatar: member.avatar,
        role: 'member',
        roleName: member.tierName,
        isVip: true,
      },
      member,
    }
  }

  @Post('login-email-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '邮箱 + 验证码免密快捷登录 (自动注册)' })
  loginEmailCode(@Body() body: LoginEmailCodeDto) {
    const isValidCode = this.walletService.verifyEmailCode(body.email, body.code)
    if (!isValidCode) {
      throw new BadRequestException('邮箱验证码错误或已过期，请重新获取')
    }

    let member = this.walletService.findMemberByEmail(body.email)
    if (member && member.status === 'disabled') {
      throw new ForbiddenException('您的账号已被管理员禁用，无法正常使用功能，请联系专属客服')
    }
    if (!member) {
      // 自动完成注册
      member = this.walletService.registerWithEmail({
        email: body.email,
      })
    }

    if (member.status === 'inactive') {
      throw new ForbiddenException('该会员账号已被冻结，请联系客服管家')
    }

    return {
      success: true,
      message: `免密登录成功，欢迎尊贵会员 ${member.userName}！`,
      accessToken: `token_mbr_${member.userId}_${Date.now()}`,
      user: {
        id: member.userId,
        userId: member.userId,
        username: member.username,
        name: member.userName,
        nickname: member.userName,
        email: member.email,
        avatar: member.avatar,
        role: 'member',
        roleName: member.tierName,
        isVip: true,
      },
      member,
    }
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '通过邮箱验证码找回并重置登录密码 (重置后自动登录)' })
  resetPassword(@Body() body: ResetPasswordDto) {
    const isValidCode = this.walletService.verifyEmailCode(body.email, body.code)
    if (!isValidCode) {
      throw new BadRequestException('邮箱验证码错误或已过期')
    }

    const member = this.walletService.resetPasswordByEmail(body.email, body.newPassword)

    return {
      success: true,
      message: '密码重置成功！已为您自动登录',
      accessToken: `token_mbr_${member.userId}_${Date.now()}`,
      user: {
        id: member.userId,
        userId: member.userId,
        username: member.username,
        name: member.userName,
        nickname: member.userName,
        email: member.email,
        avatar: member.avatar,
        role: 'member',
        roleName: member.tierName,
        isVip: true,
      },
      member,
    }
  }

  @Put('profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '会员自主修改个人资料 (头像、昵称、密码)' })
  updateProfile(@Body() body: UpdateProfileDto) {
    const member = this.walletService.updateMemberProfile(body.userId, {
      nickname: body.nickname,
      avatar: body.avatar,
      password: body.password,
      oldPassword: body.oldPassword,
    })

    return {
      success: true,
      message: '个人资料与密码已成功保存并实时生效',
      user: {
        id: member.userId,
        userId: member.userId,
        username: member.username,
        name: member.userName,
        nickname: member.userName,
        email: member.email,
        phone: member.phone,
        avatar: member.avatar,
        role: 'member',
        roleName: member.tierName,
        isVip: !member.isGuest,
        isGuest: !!member.isGuest,
        status: member.status || 'active',
        openid: member.openid || '',
      },
      member,
    }
  }

  @Get('me')
  @ApiOperation({ summary: '获取当前登录会员的个人档案与钱包数据' })
  @ApiQuery({ name: 'userId', required: false, description: '会员ID' })
  getMe(@Query('userId') userId?: string) {
    if (!userId || !userId.trim()) {
      throw new UnauthorizedException('当前未登录或缺少会员凭据')
    }
    const member = this.walletService.findMemberById(userId.trim())
    if (!member) {
      throw new UnauthorizedException('当前会员账号不存在或已被管理员注销')
    }

    if (member.status === 'disabled') {
      throw new ForbiddenException('您的账号已被管理员禁用，无法正常使用功能，请联系专属客服')
    }

    // 自动自愈：若已绑定手机号，确保其转为正式会员并按规范设置昵称为“会员+手机后四位”
    if (member.phone && member.phone.length >= 4) {
      member.isGuest = false
      if (member.tierName === '普通游客') {
        member.tierName = '正式会员'
      }
      if (!member.userName || member.userName.startsWith('游客')) {
        member.userName = `会员${member.phone.slice(-4)}`
        this.walletService.saveData()
      }
    }

    return {
      user: {
        id: member.userId,
        userId: member.userId,
        username: member.username,
        name: member.userName,
        nickname: member.userName,
        email: member.email,
        phone: member.phone,
        avatar: member.avatar,
        role: 'member',
        roleName: member.tierName,
        isVip: !member.isGuest,
        isGuest: !!member.isGuest,
        status: member.status || 'active',
        openid: member.openid || '',
      },
      member,
    }
  }

  @Post('wechat-silent-login')
  @ApiOperation({ summary: '微信小程序静默登录' })
  async wechatSilentLogin(@Body() body: { code: string }) {
    const res = await this.walletService.wechatSilentLogin(body.code)
    const member = res.member
    return {
      success: true,
      accessToken: `wx_token_${member.userId}_${Date.now()}`,
      isNewUser: res.isNewUser,
      isGuest: res.isGuest,
      user: {
        id: member.userId,
        userId: member.userId,
        username: member.username,
        name: member.userName,
        nickname: member.userName,
        email: member.email,
        phone: member.phone,
        avatar: member.avatar,
        role: 'member',
        roleName: member.tierName,
        isVip: !member.isGuest,
        isGuest: member.isGuest,
        status: member.status || 'active',
        openid: member.openid || '',
      },
      member,
    }
  }

  @Post('wechat-bind-phone')
  @ApiOperation({ summary: '微信小程序授权手机号转正' })
  async bindWechatPhone(@Body() body: { userId: string; phone?: string; code?: string }) {
    const member = await this.walletService.bindWechatPhone(body.userId, body.phone, body.code)
    return {
      success: true,
      message: '已成功绑定手机号并升级为正式会员',
      user: {
        id: member.userId,
        userId: member.userId,
        username: member.username,
        name: member.userName,
        nickname: member.userName,
        email: member.email,
        phone: member.phone,
        avatar: member.avatar,
        role: 'member',
        roleName: member.tierName,
        isVip: true,
        isGuest: false,
        status: member.status || 'active',
        openid: member.openid || '',
      },
      member,
    }
  }
}
