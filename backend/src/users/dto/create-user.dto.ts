import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateUserDto {
  @ApiProperty({ description: '系统登录账号', example: 'tokyo_dispatcher' })
  @IsString()
  @IsNotEmpty()
  username: string

  @ApiProperty({ description: '真实姓名/日文名', example: '田中 雅也' })
  @IsString()
  @IsNotEmpty()
  name: string

  @ApiProperty({ description: '联系电话', example: '+81 80-1234-5678' })
  @IsString()
  @IsNotEmpty()
  phone: string

  @ApiProperty({ description: '企业邮箱 (选填)', required: false, example: 'tanaka@miyabi-japan.com' })
  @IsString()
  @IsOptional()
  email?: string

  @ApiProperty({ description: '角色标识', example: 'dispatch_manager' })
  @IsString()
  @IsNotEmpty()
  role: string

  @ApiProperty({ description: '所属机构/分支 (选填)', required: false, example: '东京总部 · 运营指挥中心' })
  @IsString()
  @IsOptional()
  department?: string

  @ApiProperty({ description: '状态', enum: ['active', 'inactive', 'pending'], default: 'active', required: false })
  @IsEnum(['active', 'inactive', 'pending'])
  @IsOptional()
  status?: 'active' | 'inactive' | 'pending'

  @ApiProperty({ description: '是否绿牌合规认证', default: false, required: false })
  @IsBoolean()
  @IsOptional()
  driverLicenseCertified?: boolean

  @ApiProperty({ description: '登录密码 (须满足高复杂度规范)', required: false, example: 'Admin@2026!Tokyo' })
  @IsString()
  @IsOptional()
  password?: string
}

export class UpdateUserDto extends CreateUserDto {}
