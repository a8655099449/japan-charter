import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateRoleDto {
  @ApiProperty({ description: '角色名称', example: '调度运营总监' })
  @IsString()
  @IsNotEmpty()
  name: string

  @ApiProperty({ description: '角色唯一英文标识', example: 'dispatch_director' })
  @IsString()
  @IsNotEmpty()
  code: string

  @ApiProperty({ description: '角色职责描述', example: '负责包车全局排班、换车与派单' })
  @IsString()
  @IsNotEmpty()
  description: string

  @ApiProperty({ description: '数据隔离权限范围', enum: ['all', 'branch', 'personal'], default: 'all', required: false })
  @IsEnum(['all', 'branch', 'personal'])
  @IsOptional()
  dataScope?: 'all' | 'branch' | 'personal'

  @ApiProperty({ description: '角色状态', enum: ['active', 'inactive'], default: 'active' })
  @IsEnum(['active', 'inactive'])
  @IsOptional()
  status?: 'active' | 'inactive'

  @ApiProperty({ description: '权限代码列表', example: ['dashboard:view', 'charter:order:list'], required: false })
  @IsArray()
  @IsOptional()
  permissions?: string[]
}

export class UpdateRoleDto extends CreateRoleDto {}
