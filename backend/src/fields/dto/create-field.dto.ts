import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsNumber } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateFieldDto {
  @ApiProperty({ description: '字段名称', example: '豪华车型分类字典' })
  @IsString()
  @IsNotEmpty()
  name: string

  @ApiProperty({ description: '字段唯一英文标识', example: 'vehicle_models' })
  @IsString()
  @IsNotEmpty()
  code: string

  @ApiProperty({ description: '业务分类', enum: ['charter', 'driver', 'finance', 'system'], default: 'charter' })
  @IsEnum(['charter', 'driver', 'finance', 'system'])
  category: 'charter' | 'driver' | 'finance' | 'system'

  @ApiProperty({ description: '字段控件类型', enum: ['select', 'radio', 'tag', 'text', 'number'], default: 'select' })
  @IsEnum(['select', 'radio', 'tag', 'text', 'number'])
  type: 'select' | 'radio' | 'tag' | 'text' | 'number'

  @ApiProperty({ description: '字段业务说明', example: '日本全境高端包车车型与载客规格标准' })
  @IsString()
  @IsNotEmpty()
  description: string

  @ApiProperty({ description: '是否系统核心内置字典', default: false, required: false })
  @IsBoolean()
  @IsOptional()
  isSystem?: boolean
}

export class UpdateFieldDto extends CreateFieldDto {}

export class CreateOptionDto {
  @ApiProperty({ description: '选项显示文本', example: '丰田埃尔法 (Alphard VIP)' })
  @IsString()
  @IsNotEmpty()
  label: string

  @ApiProperty({ description: '选项存储值', example: 'alphard_vip' })
  @IsString()
  @IsNotEmpty()
  value: string

  @ApiProperty({ description: '色彩标识', example: 'purple', default: 'blue' })
  @IsString()
  @IsOptional()
  badgeColor?: string

  @ApiProperty({ description: '排序权重', example: 1, default: 1 })
  @IsNumber()
  @IsOptional()
  sort?: number

  @ApiProperty({ description: '业务备注', example: '头等舱座椅，4人4行李', required: false })
  @IsString()
  @IsOptional()
  remark?: string

  @ApiProperty({ description: '是否默认选中', default: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean

  @ApiProperty({ description: '启用状态', default: true })
  @IsBoolean()
  @IsOptional()
  enabled?: boolean
}

export class UpdateOptionDto {
  @ApiProperty({ description: '选项显示文本', required: false })
  @IsString()
  @IsOptional()
  label?: string

  @ApiProperty({ description: '选项存储值', required: false })
  @IsString()
  @IsOptional()
  value?: string

  @ApiProperty({ description: '色彩标识', required: false })
  @IsString()
  @IsOptional()
  badgeColor?: string

  @ApiProperty({ description: '排序权重', required: false })
  @IsNumber()
  @IsOptional()
  sort?: number

  @ApiProperty({ description: '业务备注', required: false })
  @IsString()
  @IsOptional()
  remark?: string

  @ApiProperty({ description: '是否默认选中', required: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean

  @ApiProperty({ description: '启用状态', required: false })
  @IsBoolean()
  @IsOptional()
  enabled?: boolean
}
