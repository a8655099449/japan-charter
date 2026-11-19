import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsArray } from 'class-validator'

export class UpdateMarketingConfigDto {
  @ApiPropertyOptional({ description: '品牌主标题', example: '創専 · 私享专车' })
  @IsOptional()
  @IsString()
  brandTitle?: string

  @ApiPropertyOptional({ description: '品牌副标题/英文', example: 'TOKYO & KYOTO PRIVATE FLEET' })
  @IsOptional()
  @IsString()
  brandSub?: string

  @ApiPropertyOptional({ description: '官方资质认证标签', example: '日本国交省许可绿牌车队 · 商业座席责任险' })
  @IsOptional()
  @IsString()
  qualificationTag?: string

  @ApiPropertyOptional({ description: '管家名称', example: '专属在日旅行管家' })
  @IsOptional()
  @IsString()
  conciergeName?: string

  @ApiPropertyOptional({ description: '管家微信号', example: 'japan_vip_charter' })
  @IsOptional()
  @IsString()
  conciergeWechat?: string

  @ApiPropertyOptional({ description: '管家应急电话', example: '+81 80-8888-6666' })
  @IsOptional()
  @IsString()
  conciergePhone?: string

  @ApiPropertyOptional({ description: '管家微信二维码图片链接', example: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400' })
  @IsOptional()
  @IsString()
  conciergeQrCode?: string

  @ApiPropertyOptional({ description: '管家服务时间', example: '全天候 24小时响应' })
  @IsOptional()
  @IsString()
  conciergeHours?: string

  @ApiPropertyOptional({ description: '宣传片视频标题', example: '【官方】正规绿牌营运车队实景视频' })
  @IsOptional()
  @IsString()
  videoTitle?: string

  @ApiPropertyOptional({ description: '宣传片副标题', example: '丰田埃尔法 / 海狮 VIP 商务车实拍 · 拒绝非法白牌' })
  @IsOptional()
  @IsString()
  videoSub?: string

  @ApiPropertyOptional({ description: '宣传片封面图链接' })
  @IsOptional()
  @IsString()
  videoCover?: string

  @ApiPropertyOptional({ description: '宣传片播放地址 (MP4直链)' })
  @IsOptional()
  @IsString()
  videoUrl?: string

  @ApiPropertyOptional({ description: '视频时长标注', example: '01:28' })
  @IsOptional()
  @IsString()
  videoDuration?: string

  @ApiPropertyOptional({ description: '合规资质弹窗标题' })
  @IsOptional()
  @IsString()
  popupNoticeTitle?: string

  @ApiPropertyOptional({ description: '合规资质弹窗说明文案' })
  @IsOptional()
  @IsString()
  popupNoticeContent?: string
}

export class CreateCategoryDto {
  @ApiProperty({ description: '分类名称', example: '富士山·箱根' })
  @IsNotEmpty()
  @IsString()
  name: string

  @ApiProperty({ description: '分类编码', example: 'fuji' })
  @IsNotEmpty()
  @IsString()
  code: string

  @ApiPropertyOptional({ description: '排序权重', example: 1 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '是否启用', default: true })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ description: '分类名称' })
  @IsOptional()
  @IsString()
  name?: string

  @ApiPropertyOptional({ description: '分类编码' })
  @IsOptional()
  @IsString()
  code?: string

  @ApiPropertyOptional({ description: '排序权重' })
  @IsOptional()
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean
}

export class CreateDriverDto {
  @ApiProperty({ description: '司导姓名/昵称', example: '田中 师傅' })
  @IsNotEmpty()
  @IsString()
  name: string

  @ApiPropertyOptional({ description: '司导职级头衔', example: '在日10年 · 资深司导' })
  @IsOptional()
  @IsString()
  title?: string

  @ApiProperty({ description: '司导免冠/工作头像链接' })
  @IsNotEmpty()
  @IsString()
  avatar: string

  @ApiProperty({ description: '在日驾龄年限', example: 10 })
  @IsNumber()
  drivingYears: number

  @ApiPropertyOptional({ description: '评分 (最高5.0)', example: 4.99 })
  @IsOptional()
  @IsNumber()
  rating?: number

  @ApiPropertyOptional({ description: '累计接单数量', example: 680 })
  @IsOptional()
  @IsNumber()
  orderCount?: number

  @ApiProperty({ description: '精通语言', example: ['中日双语', '英语'] })
  @IsArray()
  languages: string[]

  @ApiProperty({ description: '擅长路线与特色', example: ['东京市区商务', '银座私人买手', '政商贵宾接待'] })
  @IsArray()
  specialtyTags: string[]

  @ApiPropertyOptional({ description: '带车实录短视频链接' })
  @IsOptional()
  @IsString()
  videoUrl?: string

  @ApiPropertyOptional({ description: '视频时长标注', example: '00:45' })
  @IsOptional()
  @IsString()
  videoDuration?: string

  @ApiPropertyOptional({ description: '是否在首页精选推荐横滑展示', default: true })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean

  @ApiPropertyOptional({ description: '是否支持客户指定预约', default: true })
  @IsOptional()
  @IsBoolean()
  canDesignate?: boolean

  @ApiPropertyOptional({ description: '排序权重', default: 1 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '状态', enum: ['active', 'resting', 'disabled'], default: 'active' })
  @IsOptional()
  @IsString()
  status?: 'active' | 'resting' | 'disabled'
}

export class UpdateDriverDto {
  @ApiPropertyOptional({ description: '司导姓名/昵称' })
  @IsOptional()
  @IsString()
  name?: string

  @ApiPropertyOptional({ description: '司导职级头衔' })
  @IsOptional()
  @IsString()
  title?: string

  @ApiPropertyOptional({ description: '司导免冠/工作头像链接' })
  @IsOptional()
  @IsString()
  avatar?: string

  @ApiPropertyOptional({ description: '在日驾龄年限' })
  @IsOptional()
  @IsNumber()
  drivingYears?: number

  @ApiPropertyOptional({ description: '评分' })
  @IsOptional()
  @IsNumber()
  rating?: number

  @ApiPropertyOptional({ description: '累计接单数量' })
  @IsOptional()
  @IsNumber()
  orderCount?: number

  @ApiPropertyOptional({ description: '精通语言' })
  @IsOptional()
  @IsArray()
  languages?: string[]

  @ApiPropertyOptional({ description: '擅长路线与特色' })
  @IsOptional()
  @IsArray()
  specialtyTags?: string[]

  @ApiPropertyOptional({ description: '带车实录短视频链接' })
  @IsOptional()
  @IsString()
  videoUrl?: string

  @ApiPropertyOptional({ description: '视频时长标注' })
  @IsOptional()
  @IsString()
  videoDuration?: string

  @ApiPropertyOptional({ description: '是否在首页精选推荐横滑展示' })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean

  @ApiPropertyOptional({ description: '是否支持客户指定预约' })
  @IsOptional()
  @IsBoolean()
  canDesignate?: boolean

  @ApiPropertyOptional({ description: '排序权重' })
  @IsOptional()
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '状态', enum: ['active', 'resting', 'disabled'] })
  @IsOptional()
  @IsString()
  status?: 'active' | 'resting' | 'disabled'
}

export class CreateBannerDto {
  @ApiProperty({ description: '轮播图主标题', example: '【官方旗舰】日本国交省正规绿牌营运车队全景实录' })
  @IsNotEmpty({ message: '轮播图标题不能为空' })
  @IsString()
  title: string

  @ApiPropertyOptional({ description: '轮播图副标/说明', example: '100% 官方合规商业绿牌 · 尊贵私享出行保障' })
  @IsOptional()
  @IsString()
  subTitle?: string

  @ApiProperty({ description: '轮播图封面图片URL', example: 'https://charter.kkjss.top/storage/banners/banner1.jpg' })
  @IsNotEmpty({ message: '轮播图图片不能为空' })
  @IsString()
  imageUrl: string

  @ApiPropertyOptional({ description: '角标标签', example: '官方认证' })
  @IsOptional()
  @IsString()
  tag?: string

  @ApiPropertyOptional({ description: '排序权重', example: 1 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '是否启用', example: true })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean

  @ApiPropertyOptional({ description: '图文详情富文本内容 (HTML)', example: '<h2>官方车队风采</h2><p>介绍内容...</p>' })
  @IsOptional()
  @IsString()
  richContent?: string
}

export class UpdateBannerDto {
  @ApiPropertyOptional({ description: '轮播图主标题' })
  @IsOptional()
  @IsString()
  title?: string

  @ApiPropertyOptional({ description: '轮播图副标/说明' })
  @IsOptional()
  @IsString()
  subTitle?: string

  @ApiPropertyOptional({ description: '轮播图封面图片URL' })
  @IsOptional()
  @IsString()
  imageUrl?: string

  @ApiPropertyOptional({ description: '角标标签' })
  @IsOptional()
  @IsString()
  tag?: string

  @ApiPropertyOptional({ description: '排序权重' })
  @IsOptional()
  @IsNumber()
  sortOrder?: number

  @ApiPropertyOptional({ description: '是否启用' })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean

  @ApiPropertyOptional({ description: '图文详情富文本内容 (HTML)' })
  @IsOptional()
  @IsString()
  richContent?: string
}
