import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { ProductsService } from './products.service.js'
import { CreateProductDto, UpdateProductDto, QueryProductDto } from './dto/product.dto.js'

@ApiTags('包车线路与商品货架')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: '获取商品线路列表 (支持分类/状态/关键词筛选)' })
  findAll(@Query() query: QueryProductDto) {
    return this.productsService.findAll(query)
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条商品线路详情' })
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id)
  }

  @Post()
  @ApiOperation({ summary: '新增包车商品线路' })
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto)
  }

  @Put(':id')
  @ApiOperation({ summary: '修改包车商品线路' })
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除包车商品线路' })
  remove(@Param('id') id: string) {
    return this.productsService.remove(id)
  }

  @Patch(':id/status')
  @ApiOperation({ summary: '快捷切换商品上架/草稿状态' })
  toggleStatus(@Param('id') id: string) {
    return this.productsService.toggleStatus(id)
  }

  @Patch(':id/recommend')
  @ApiOperation({ summary: '快捷切换商品热推状态' })
  toggleRecommend(@Param('id') id: string) {
    return this.productsService.toggleRecommend(id)
  }
}
