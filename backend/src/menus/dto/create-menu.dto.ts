import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber, IsBoolean } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateMenuDto {
  @ApiProperty({ description: '菜单显示名称', example: '包车与调度中心' })
  @IsString()
  @IsNotEmpty()
  title: string

  @ApiProperty({ description: '节点类型', enum: ['directory', 'menu', 'button'], default: 'menu' })
  @IsEnum(['directory', 'menu', 'button'])
  type: 'directory' | 'menu' | 'button'

  @ApiProperty({ description: '路由路径 (Path)', example: '/charter/dispatch', required: false })
  @IsString()
  @IsOptional()
  path?: string

  @ApiProperty({ description: '前端组件路径', example: '@/features/charter/dispatch/index.tsx', required: false })
  @IsString()
  @IsOptional()
  component?: string

  @ApiProperty({ description: 'Lucide 图标名', example: 'Car', required: false })
  @IsString()
  @IsOptional()
  icon?: string

  @ApiProperty({ description: '排序序号', example: 1, default: 1 })
  @IsNumber()
  @IsOptional()
  sort?: number

  @ApiProperty({ description: '权限标识符', example: 'charter:dispatch:view', required: false })
  @IsString()
  @IsOptional()
  permission?: string

  @ApiProperty({ description: '是否在侧边栏显示', default: true })
  @IsBoolean()
  @IsOptional()
  visible?: boolean

  @ApiProperty({ description: '是否开启路由缓存 KeepAlive', default: false })
  @IsBoolean()
  @IsOptional()
  keepAlive?: boolean

  @ApiProperty({ description: '父级菜单ID (顶级目录传 null)', required: false, nullable: true })
  @IsOptional()
  parentId?: string | null
}

export class UpdateMenuDto extends CreateMenuDto {}
