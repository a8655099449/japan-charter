import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import * as fs from 'fs'
import * as path from 'path'
import {
  MarketingConfig,
  CategoryTag,
  Driver,
  Banner,
  MarketingConfigEntity,
  CategoryTagEntity,
  DriverEntity,
  BannerEntity,
} from './entities/marketing.entity.js'
import {
  UpdateMarketingConfigDto,
  CreateCategoryDto,
  UpdateCategoryDto,
  CreateDriverDto,
  UpdateDriverDto,
  CreateBannerDto,
  UpdateBannerDto,
} from './dto/marketing.dto.js'

const DEFAULT_CONFIG: MarketingConfig = {
  brandTitle: 'NAGIO · 私享专车',
  brandSub: 'NAGIO VIP PRIVATE FLEET',
  qualificationTag: '日本正规国交省绿牌营运车队 · 全车配备法定高额商业险',
  conciergeName: '专属在日旅行管家',
  conciergeWechat: 'japan_vip_charter',
  conciergePhone: '+81 80-8888-6666',
  conciergeQrCode: 'https://charter.kkjss.top/storage/concierge/concierge_avatar.jpg',
  conciergeHours: '全天候 24小时专属管家响应',
  videoTitle: '【官方】正规绿牌营运车队实景视频',
  videoSub: '丰田埃尔法 / 海狮 VIP 商务车实拍 · 拒绝非法白牌',
  videoCover: 'https://charter.kkjss.top/storage/video/video_cover.jpg',
  videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-tokyo-traffic-at-night-4128-large.mp4',
  videoDuration: '01:28',
  popupNoticeTitle: '日本国交省许可绿牌车队 · 品质保证',
  popupNoticeContent:
    '我们全车队均持有日本国土交通省正式核发的绿牌旅客运输营运资质，配备法定高额商业乘客座席意外险，全员在日驾龄5年以上，绝不使用任何非法黑车白牌。车舱全面深度消毒与无烟处理，提供矿泉水、车载高速Wi-Fi与雨伞等完备礼遇。',
  updatedAt: new Date().toISOString(),
}

const DEFAULT_CATEGORIES: CategoryTag[] = [
  { id: 'CAT-ALL', name: '全部', code: 'all', sortOrder: 1, isEnabled: true, createdAt: '2026-10-18' },
  { id: 'CAT-FUJI', name: '富士山·箱根', code: 'fuji', sortOrder: 2, isEnabled: true, createdAt: '2026-10-18' },
  { id: 'CAT-KANSAI', name: '京都·奈良', code: 'kansai', sortOrder: 3, isEnabled: true, createdAt: '2026-10-18' },
  { id: 'CAT-HOKKAIDO', name: '北海道', code: 'hokkaido', sortOrder: 4, isEnabled: true, createdAt: '2026-10-18' },
  { id: 'CAT-AIRPORT', name: '东京·接送机', code: 'airport', sortOrder: 5, isEnabled: true, createdAt: '2026-10-18' },
]

const DEFAULT_BANNERS: Banner[] = [
  {
    id: 'banner_fleet_01',
    title: '日本国交省正规绿牌营运车队全景实录',
    subTitle: '100% 官方商业绿牌 · 法定高额商业险 · 奢华私享出行',
    imageUrl: 'https://charter.kkjss.top/storage/routes/kyoto_01.jpg',
    tag: '',
    sortOrder: 1,
    isEnabled: true,
    richContent: `<div style="font-size: 15px; line-height: 1.8; color: #333333;"><h2 style="font-size: 20px; font-weight: 700; color: #111111; margin-bottom: 12px; border-left: 4px solid #D4AF37; padding-left: 10px;">日本国交省许可绿牌车队 · 尊荣安全背书</h2><p style="margin-bottom: 14px;">雅行日本（Miyabi Japan VIP Charter）隶属于日本正规客运交通运输资质实体，旗下全量营运车辆均持有日本国土交通省正式核发的<b>“绿底白字”正规客运机动车绿牌营运资质（緑ナンバー）</b>。</p></div>`,
    createdAt: '2026-10-30',
    updatedAt: '2026-10-30',
  },
  {
    id: 'banner_fuji_02',
    title: '【富士山与箱根】私享单日定制深度巡游',
    subTitle: '专车上门接送 · 自由掌控驻留时长 · 绝景私汤与秘境',
    imageUrl: 'https://charter.kkjss.top/storage/routes/fuji_01.jpg',
    tag: '私享定制',
    sortOrder: 2,
    isEnabled: true,
    richContent: `<div style="font-size: 15px; line-height: 1.8; color: #333333;"><h2 style="font-size: 20px; font-weight: 700; color: #111111; margin-bottom: 12px; border-left: 4px solid #D4AF37; padding-left: 10px;">富士灵峰与名汤箱根 · 10小时纯享私人专车</h2><p style="margin-bottom: 14px;">告别走马观花式的传统跟团与繁琐的新干线换乘，尊享专属司导专车从东京市区酒店直达富士山核心绝景区域。</p></div>`,
    createdAt: '2026-10-30',
    updatedAt: '2026-10-30',
  },
  {
    id: 'banner_airport_03',
    title: '【成田 / 羽田 / 关西】VIP 机场专属无缝接送机',
    subTitle: '航班免费守候 · 举牌专人接机 · 全程协助重物行李搬运',
    imageUrl: 'https://charter.kkjss.top/storage/routes/airport_01.jpg',
    tag: '极速出行',
    sortOrder: 3,
    isEnabled: true,
    richContent: `<div style="font-size: 15px; line-height: 1.8; color: #333333;"><h2 style="font-size: 20px; font-weight: 700; color: #111111; margin-bottom: 12px; border-left: 4px solid #D4AF37; padding-left: 10px;">跨国航班到达 · 尊贵从容的第一站</h2><p style="margin-bottom: 14px;">无论降落在东京成田机场（NRT）、羽田机场（HND）或是大阪关西机场（KIX），您的金牌司导均会提前 20 分钟抵达贵宾到达大厅，手持尊贵姓名标牌静候您的到来。</p></div>`,
    createdAt: '2026-10-30',
    updatedAt: '2026-10-30',
  },
]

@Injectable()
export class MarketingService implements OnModuleInit {
  constructor(
    @InjectRepository(MarketingConfigEntity)
    private readonly configRepo: Repository<MarketingConfigEntity>,
    @InjectRepository(CategoryTagEntity)
    private readonly categoryRepo: Repository<CategoryTagEntity>,
    @InjectRepository(DriverEntity)
    private readonly driverRepo: Repository<DriverEntity>,
    @InjectRepository(BannerEntity)
    private readonly bannerRepo: Repository<BannerEntity>
  ) {}

  private get dataDir() {
    return path.resolve(process.cwd(), 'data')
  }

  private readJsonSafe<T>(filename: string): T | null {
    try {
      const fullPath = path.join(this.dataDir, filename)
      if (fs.existsSync(fullPath)) {
        return JSON.parse(fs.readFileSync(fullPath, 'utf-8'))
      }
    } catch (e) {
      console.warn(`[MarketingService] 读取 ${filename} 失败:`, e)
    }
    return null
  }

  async onModuleInit() {
    if ((await this.configRepo.count()) === 0) {
      const fileCfg = this.readJsonSafe<Partial<MarketingConfig>>('marketing_config.json')
      await this.configRepo.save({
        id: 'default',
        ...DEFAULT_CONFIG,
        ...(fileCfg || {}),
      })
    }

    if ((await this.categoryRepo.count()) === 0) {
      const fileCats = this.readJsonSafe<CategoryTag[]>('categories.json')
      const list = Array.isArray(fileCats) && fileCats.length > 0 ? fileCats : DEFAULT_CATEGORIES
      await this.categoryRepo.save(list)
    }

    if ((await this.driverRepo.count()) === 0) {
      const fileDrivers = this.readJsonSafe<Driver[]>('drivers.json')
      if (Array.isArray(fileDrivers) && fileDrivers.length > 0) {
        await this.driverRepo.save(
          fileDrivers.map((d) => ({
            ...d,
            status: d.status || 'active',
            isFeatured: d.isFeatured ?? true,
          }))
        )
      }
    }

    if ((await this.bannerRepo.count()) === 0) {
      const fileBanners = this.readJsonSafe<Banner[]>('banners.json')
      const list = Array.isArray(fileBanners) && fileBanners.length > 0 ? fileBanners : DEFAULT_BANNERS
      await this.bannerRepo.save(list)
    }
  }

  private toDriver(entity: DriverEntity): Driver {
    return {
      ...entity,
      rating: Number(entity.rating),
      languages: entity.languages || [],
      specialtyTags: entity.specialtyTags || [],
      videoUrl: entity.videoUrl || undefined,
      videoDuration: entity.videoDuration || undefined,
    }
  }

  // ================= 1. 全局营销配置接口 =================
  async getConfig(): Promise<MarketingConfig> {
    const row = await this.configRepo.findOne({ where: { id: 'default' } })
    if (!row) return DEFAULT_CONFIG
    const { id: _id, ...rest } = row
    return rest
  }

  async updateConfig(dto: UpdateMarketingConfigDto): Promise<MarketingConfig> {
    const current = await this.getConfig()
    const updated: MarketingConfig = {
      ...current,
      ...dto,
      updatedAt: new Date().toISOString(),
    }
    await this.configRepo.save({ id: 'default', ...updated })
    return updated
  }

  // ================= 2. 目的地分类标签接口 =================
  async getCategories(): Promise<CategoryTag[]> {
    return this.categoryRepo.find({ order: { sortOrder: 'ASC' } })
  }

  async createCategory(dto: CreateCategoryDto): Promise<CategoryTag> {
    const count = await this.categoryRepo.count()
    const entity = this.categoryRepo.create({
      id: `CAT-${Date.now().toString(36).toUpperCase()}`,
      name: dto.name,
      code: dto.code,
      sortOrder: dto.sortOrder ?? count + 1,
      isEnabled: dto.isEnabled ?? true,
      createdAt: new Date().toISOString().split('T')[0],
    })
    return this.categoryRepo.save(entity)
  }

  async updateCategory(id: string, dto: UpdateCategoryDto): Promise<CategoryTag> {
    const cat = await this.categoryRepo.findOne({ where: { id } })
    if (!cat) throw new NotFoundException(`分类 ${id} 未找到`)
    Object.assign(cat, dto)
    return this.categoryRepo.save(cat)
  }

  async deleteCategory(id: string): Promise<{ success: boolean }> {
    const res = await this.categoryRepo.delete({ id })
    if (!res.affected) throw new NotFoundException(`分类 ${id} 未找到`)
    return { success: true }
  }

  // ================= 3. 金牌司导库接口 =================
  async getDrivers(onlyFeatured = false): Promise<Driver[]> {
    const rows = await this.driverRepo.find({ order: { sortOrder: 'ASC' } })
    let list = rows.map((r) => this.toDriver(r))
    if (onlyFeatured) {
      list = list.filter((d) => d.isFeatured && (!d.status || d.status === 'active'))
    }
    return list
  }

  async getDriverById(id: string): Promise<Driver> {
    const driver = await this.driverRepo.findOne({ where: { id } })
    if (!driver) throw new NotFoundException(`司导 ${id} 未找到`)
    return this.toDriver(driver)
  }

  async createDriver(dto: CreateDriverDto): Promise<Driver> {
    const count = await this.driverRepo.count()
    const entity = this.driverRepo.create({
      id: `DRV-${Date.now().toString(36).toUpperCase()}`,
      name: dto.name,
      title: dto.title || `在日${dto.drivingYears}年 · 资深司导`,
      avatar: dto.avatar,
      drivingYears: dto.drivingYears,
      rating: dto.rating ?? 5.0,
      orderCount: dto.orderCount ?? 0,
      languages: dto.languages || ['中日双语'],
      specialtyTags: dto.specialtyTags || [],
      videoUrl: dto.videoUrl,
      videoDuration: dto.videoDuration || '00:45',
      isFeatured: dto.isFeatured ?? true,
      canDesignate: dto.canDesignate ?? true,
      sortOrder: dto.sortOrder ?? count + 1,
      status: dto.status || 'active',
      createdAt: new Date().toISOString().split('T')[0],
    })
    const saved = await this.driverRepo.save(entity)
    return this.toDriver(saved)
  }

  async updateDriver(id: string, dto: UpdateDriverDto): Promise<Driver> {
    const driver = await this.driverRepo.findOne({ where: { id } })
    if (!driver) throw new NotFoundException(`司导 ${id} 未找到`)
    Object.assign(driver, dto)
    const saved = await this.driverRepo.save(driver)
    return this.toDriver(saved)
  }

  async deleteDriver(id: string): Promise<{ success: boolean }> {
    const res = await this.driverRepo.delete({ id })
    if (!res.affected) throw new NotFoundException(`司导 ${id} 未找到`)
    return { success: true }
  }

  async toggleDriverFeatured(id: string): Promise<Driver> {
    const driver = await this.driverRepo.findOne({ where: { id } })
    if (!driver) throw new NotFoundException(`司导 ${id} 未找到`)
    driver.isFeatured = !driver.isFeatured
    const saved = await this.driverRepo.save(driver)
    return this.toDriver(saved)
  }

  // ================= 4. 移动端/小程序聚合包接口 =================
  async getHomeMarketingBundle() {
    const [config, categories, featuredDrivers] = await Promise.all([
      this.getConfig(),
      this.getCategories(),
      this.getDrivers(true),
    ])
    return {
      config,
      categories: categories.filter((c) => c.isEnabled),
      featuredDrivers,
    }
  }

  // ================= 5. 首页轮播图与富文本图文详情管理 =================
  async getBanners(): Promise<Banner[]> {
    const rows = await this.bannerRepo.find({ order: { sortOrder: 'ASC' } })
    return rows.filter((b) => b.isEnabled !== false)
  }

  async getAdminBanners(): Promise<Banner[]> {
    return this.bannerRepo.find({ order: { sortOrder: 'ASC' } })
  }

  async getBannerById(id: string): Promise<Banner> {
    const banner = await this.bannerRepo.findOne({ where: { id } })
    if (!banner) throw new NotFoundException(`未找到目标轮播图 (ID: ${id})`)
    return banner
  }

  async createBanner(dto: CreateBannerDto): Promise<Banner> {
    const count = await this.bannerRepo.count()
    const today = new Date().toISOString().split('T')[0]
    const entity = this.bannerRepo.create({
      id: `banner_${Date.now()}`,
      title: dto.title,
      subTitle: dto.subTitle || '',
      imageUrl: dto.imageUrl,
      tag: dto.tag || '',
      sortOrder: Number(dto.sortOrder || count + 1),
      isEnabled: dto.isEnabled !== false,
      richContent: dto.richContent || '',
      createdAt: today,
      updatedAt: today,
    })
    return this.bannerRepo.save(entity)
  }

  async updateBanner(id: string, dto: UpdateBannerDto): Promise<Banner> {
    const banner = await this.bannerRepo.findOne({ where: { id } })
    if (!banner) throw new NotFoundException(`未找到目标轮播图 (ID: ${id})`)
    if (dto.title !== undefined) banner.title = dto.title
    if (dto.subTitle !== undefined) banner.subTitle = dto.subTitle
    if (dto.imageUrl !== undefined) banner.imageUrl = dto.imageUrl
    if (dto.tag !== undefined) banner.tag = dto.tag
    if (dto.sortOrder !== undefined) banner.sortOrder = Number(dto.sortOrder)
    if (dto.isEnabled !== undefined) banner.isEnabled = dto.isEnabled
    if (dto.richContent !== undefined) banner.richContent = dto.richContent
    banner.updatedAt = new Date().toISOString().split('T')[0]
    return this.bannerRepo.save(banner)
  }

  async deleteBanner(id: string): Promise<{ success: boolean }> {
    const res = await this.bannerRepo.delete({ id })
    if (!res.affected) throw new NotFoundException(`未找到目标轮播图 (ID: ${id})`)
    return { success: true }
  }

  async toggleBanner(id: string): Promise<Banner> {
    const banner = await this.bannerRepo.findOne({ where: { id } })
    if (!banner) throw new NotFoundException(`未找到目标轮播图 (ID: ${id})`)
    banner.isEnabled = !banner.isEnabled
    banner.updatedAt = new Date().toISOString().split('T')[0]
    return this.bannerRepo.save(banner)
  }
}
