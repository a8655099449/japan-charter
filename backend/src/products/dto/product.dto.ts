import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsArray,
  IsIn,
} from 'class-validator'

export class ItineraryNodeDto {
  @ApiProperty({ description: '时间点，如 09:00', example: '09:00' })
  @IsString()
  time: string

  @ApiProperty({ description: '节点标题', example: '东京市区酒店上门迎接' })
  @IsString()
  title: string

  @ApiProperty({ description: '节点说明' })
  @IsString()
  desc: string
}

export class CreateProductDto {
  @ApiProperty({ description: '线路商品名称', example: '【富士山全景经典】新仓山浅间公园 + 日川时计店 + 河口湖 纯玩一日' })
  @IsNotEmpty()
  @IsString()
  title: string

  @ApiPropertyOptional({ description: '副标题/亮点描述', example: '经典日租 · 10小时包车随行 · 纯玩无购物' })
  @IsOptional()
  @IsString()
  subTitle?: string

  @ApiProperty({ description: '出发城市', example: '东京出发' })
  @IsNotEmpty()
  @IsString()
  departureCity: string

  @ApiProperty({ description: '目的地城市/景区', example: '富士山·箱根' })
  @IsNotEmpty()
  @IsString()
  destinationCity: string

  @ApiProperty({ description: '所属分类编码数组', example: ['fuji', 'all'] })
  @IsArray()
  categoryCodes: string[]

  @ApiProperty({ description: '服务类型', enum: ['day_charter', 'airport_transfer', 'multi_day'], example: 'day_charter' })
  @IsIn(['day_charter', 'airport_transfer', 'multi_day'])
  serviceType: 'day_charter' | 'airport_transfer' | 'multi_day'

  @ApiProperty({ description: '封面图片链接' })
  @IsNotEmpty()
  @IsString()
  coverImage: string

  @ApiPropertyOptional({ description: '相册图集' })
  @IsOptional()
  @IsArray()
  images?: string[]

  @ApiPropertyOptional({ description: '币种', default: 'JPY', enum: ['JPY', 'CNY'] })
  @IsOptional()
  @IsIn(['JPY', 'CNY'])
  currency?: 'JPY' | 'CNY'

  @ApiProperty({ description: '基准门市原价', example: 85000 })
  @IsNumber()
  originalPrice: number

  @ApiPropertyOptional({ description: '是否参与会员专属折扣', default: true })
  @IsOptional()
  @IsBoolean()
  isMemberDiscount?: boolean

  @ApiPropertyOptional({ description: '会员折扣率，如 0.88 为8.8折', default: 0.88 })
  @IsOptional()
  @IsNumber()
  discountRate?: number

  @ApiPropertyOptional({ description: '超时单价/小时', default: 5000 })
  @IsOptional()
  @IsNumber()
  overtimeRate?: number

  @ApiPropertyOptional({ description: '超公里单价/km', default: 300 })
  @IsOptional()
  @IsNumber()
  extraKmRate?: number

  @ApiPropertyOptional({ description: '推荐车型列表', example: ['丰田埃尔法7座', '丰田海狮VIP 商务'] })
  @IsOptional()
  @IsArray()
  vehicleModels?: string[]

  @ApiPropertyOptional({ description: '最大乘客人数', default: 6 })
  @IsOptional()
  @IsNumber()
  maxPassengers?: number

  @ApiPropertyOptional({ description: '最大行李件数', default: 4 })
  @IsOptional()
  @IsNumber()
  maxLuggages?: number

  @ApiPropertyOptional({ description: '免费配套设施' })
  @IsOptional()
  @IsArray()
  amenities?: string[]

  @ApiPropertyOptional({ description: '核心亮点标签' })
  @IsOptional()
  @IsArray()
  highlights?: string[]

  @ApiPropertyOptional({ description: '行程时间节点列表', type: [ItineraryNodeDto] })
  @IsOptional()
  @IsArray()
  itinerary?: ItineraryNodeDto[]

  @ApiPropertyOptional({ description: '费用包含项' })
  @IsOptional()
  @IsArray()
  priceIncluded?: string[]

  @ApiPropertyOptional({ description: '费用不含项' })
  @IsOptional()
  @IsArray()
  priceExcluded?: string[]

  @ApiPropertyOptional({ description: '退改保障政策' })
  @IsOptional()
  @IsString()
  cancelPolicy?: string

  @ApiPropertyOptional({ description: '状态', enum: ['active', 'draft', 'archived'], default: 'active' })
  @IsOptional()
  @IsString()
  status?: 'active' | 'draft' | 'archived'

  @ApiPropertyOptional({ description: '排序权重', default: 1 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '是否热选推荐', default: true })
  @IsOptional()
  @IsBoolean()
  isHotRecommend?: boolean
}

export class UpdateProductDto {
  @ApiPropertyOptional({ description: '线路商品名称' })
  @IsOptional()
  @IsString()
  title?: string

  @ApiPropertyOptional({ description: '副标题/亮点描述' })
  @IsOptional()
  @IsString()
  subTitle?: string

  @ApiPropertyOptional({ description: '出发城市' })
  @IsOptional()
  @IsString()
  departureCity?: string

  @ApiPropertyOptional({ description: '目的地城市/景区' })
  @IsOptional()
  @IsString()
  destinationCity?: string

  @ApiPropertyOptional({ description: '所属分类编码数组' })
  @IsOptional()
  @IsArray()
  categoryCodes?: string[]

  @ApiPropertyOptional({ description: '服务类型', enum: ['day_charter', 'airport_transfer', 'multi_day'] })
  @IsOptional()
  @IsIn(['day_charter', 'airport_transfer', 'multi_day'])
  serviceType?: 'day_charter' | 'airport_transfer' | 'multi_day'

  @ApiPropertyOptional({ description: '封面图片链接' })
  @IsOptional()
  @IsString()
  coverImage?: string

  @ApiPropertyOptional({ description: '相册图集' })
  @IsOptional()
  @IsArray()
  images?: string[]

  @ApiPropertyOptional({ description: '币种', enum: ['JPY', 'CNY'] })
  @IsOptional()
  @IsIn(['JPY', 'CNY'])
  currency?: 'JPY' | 'CNY'

  @ApiPropertyOptional({ description: '基准门市原价' })
  @IsOptional()
  @IsNumber()
  originalPrice?: number

  @ApiPropertyOptional({ description: '是否参与会员专属折扣' })
  @IsOptional()
  @IsBoolean()
  isMemberDiscount?: boolean

  @ApiPropertyOptional({ description: '会员折扣率' })
  @IsOptional()
  @IsNumber()
  discountRate?: number

  @ApiPropertyOptional({ description: '超时单价/小时' })
  @IsOptional()
  @IsNumber()
  overtimeRate?: number

  @ApiPropertyOptional({ description: '超公里单价/km' })
  @IsOptional()
  @IsNumber()
  extraKmRate?: number

  @ApiPropertyOptional({ description: '推荐车型列表' })
  @IsOptional()
  @IsArray()
  vehicleModels?: string[]

  @ApiPropertyOptional({ description: '最大乘客人数' })
  @IsOptional()
  @IsNumber()
  maxPassengers?: number

  @ApiPropertyOptional({ description: '最大行李件数' })
  @IsOptional()
  @IsNumber()
  maxLuggages?: number

  @ApiPropertyOptional({ description: '免费配套设施' })
  @IsOptional()
  @IsArray()
  amenities?: string[]

  @ApiPropertyOptional({ description: '核心亮点标签' })
  @IsOptional()
  @IsArray()
  highlights?: string[]

  @ApiPropertyOptional({ description: '行程时间节点列表', type: [ItineraryNodeDto] })
  @IsOptional()
  @IsArray()
  itinerary?: ItineraryNodeDto[]

  @ApiPropertyOptional({ description: '费用包含项' })
  @IsOptional()
  @IsArray()
  priceIncluded?: string[]

  @ApiPropertyOptional({ description: '费用不含项' })
  @IsOptional()
  @IsArray()
  priceExcluded?: string[]

  @ApiPropertyOptional({ description: '退改保障政策' })
  @IsOptional()
  @IsString()
  cancelPolicy?: string

  @ApiPropertyOptional({ description: '状态', enum: ['active', 'draft', 'archived'] })
  @IsOptional()
  @IsString()
  status?: 'active' | 'draft' | 'archived'

  @ApiPropertyOptional({ description: '排序权重' })
  @IsOptional()
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '是否热选推荐' })
  @IsOptional()
  @IsBoolean()
  isHotRecommend?: boolean
}

export class QueryProductDto {
  @ApiPropertyOptional({ description: '分类编码', example: 'fuji' })
  @IsOptional()
  @IsString()
  category?: string

  @ApiPropertyOptional({ description: '状态过滤', example: 'active' })
  @IsOptional()
  @IsString()
  status?: string

  @ApiPropertyOptional({ description: '搜索关键词' })
  @IsOptional()
  @IsString()
  keyword?: string
}
