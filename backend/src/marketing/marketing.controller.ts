import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { MarketingService } from './marketing.service.js'
import {
  UpdateMarketingConfigDto,
  CreateCategoryDto,
  UpdateCategoryDto,
  CreateDriverDto,
  UpdateDriverDto,
} from './dto/marketing.dto.js'

@ApiTags('营销配置与展示中心')
@Controller('marketing')
export class MarketingController {
  constructor(private readonly marketingService: MarketingService) {}

  // 1. 全局品牌、管家与宣传片配置
  @Get('config')
  @ApiOperation({ summary: '获取全局营销与品牌配置' })
  getConfig() {
    return this.marketingService.getConfig()
  }

  @Put('config')
  @ApiOperation({ summary: '更新全局营销与品牌配置' })
  updateConfig(@Body() dto: UpdateMarketingConfigDto) {
    return this.marketingService.updateConfig(dto)
  }

  // 2. 城市分类标签
  @Get('categories')
  @ApiOperation({ summary: '获取全部目的地分类标签' })
  getCategories() {
    return this.marketingService.getCategories()
  }

  @Post('categories')
  @ApiOperation({ summary: '新增目的地分类标签' })
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.marketingService.createCategory(dto)
  }

  @Put('categories/:id')
  @ApiOperation({ summary: '更新目的地分类标签' })
  updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.marketingService.updateCategory(id, dto)
  }

  @Delete('categories/:id')
  @ApiOperation({ summary: '删除目的地分类标签' })
  deleteCategory(@Param('id') id: string) {
    return this.marketingService.deleteCategory(id)
  }

  // 3. 金牌司导库
  @Get('drivers')
  @ApiOperation({ summary: '获取司导列表' })
  @ApiQuery({ name: 'featuredOnly', required: false, description: '是否仅获取首页推荐司导' })
  getDrivers(@Query('featuredOnly') featuredOnly?: string) {
    return this.marketingService.getDrivers(featuredOnly === 'true')
  }

  @Get('drivers/:id')
  @ApiOperation({ summary: '获取单条司导详情' })
  getDriverById(@Param('id') id: string) {
    return this.marketingService.getDriverById(id)
  }

  @Post('drivers')
  @ApiOperation({ summary: '新增在日司导' })
  createDriver(@Body() dto: CreateDriverDto) {
    return this.marketingService.createDriver(dto)
  }

  @Put('drivers/:id')
  @ApiOperation({ summary: '编辑在日司导信息' })
  updateDriver(@Param('id') id: string, @Body() dto: UpdateDriverDto) {
    return this.marketingService.updateDriver(id, dto)
  }

  @Delete('drivers/:id')
  @ApiOperation({ summary: '删除在日司导' })
  deleteDriver(@Param('id') id: string) {
    return this.marketingService.deleteDriver(id)
  }

  @Patch('drivers/:id/toggle-featured')
  @ApiOperation({ summary: '快捷切换司导首页推荐状态' })
  toggleDriverFeatured(@Param('id') id: string) {
    return this.marketingService.toggleDriverFeatured(id)
  }

  // 4. 移动端/小程序聚合包
  @Get('home-bundle')
  @ApiOperation({ summary: '移动端/小程序首页一键获取全量营销包' })
  getHomeBundle() {
    return this.marketingService.getHomeMarketingBundle()
  }
}
