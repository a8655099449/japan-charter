import { Injectable, NotFoundException } from '@nestjs/common'
import * as fs from 'fs'
import * as path from 'path'
import { MarketingConfig, CategoryTag, Driver } from './entities/marketing.entity.js'
import {
  UpdateMarketingConfigDto,
  CreateCategoryDto,
  UpdateCategoryDto,
  CreateDriverDto,
  UpdateDriverDto,
} from './dto/marketing.dto.js'

@Injectable()
export class MarketingService {
  constructor() {
    this.loadData()
  }

  private get dataDir() {
    return path.resolve(process.cwd(), 'data')
  }

  private get driversFile() {
    return path.join(this.dataDir, 'drivers.json')
  }

  private get categoriesFile() {
    return path.join(this.dataDir, 'categories.json')
  }

  private get configFile() {
    return path.join(this.dataDir, 'marketing_config.json')
  }

  private loadData() {
    try {
      if (fs.existsSync(this.driversFile)) {
        const rawDrivers = JSON.parse(fs.readFileSync(this.driversFile, 'utf-8'))
        this.drivers = (Array.isArray(rawDrivers) ? rawDrivers : []).map((d) => ({
          ...d,
          status: d.status || 'active',
          isFeatured: d.isFeatured ?? true,
        }))
      } else {
        this.drivers = []
      }
      if (fs.existsSync(this.categoriesFile)) {
        this.categories = JSON.parse(fs.readFileSync(this.categoriesFile, 'utf-8'))
      }
      if (fs.existsSync(this.configFile)) {
        this.config = { ...this.config, ...JSON.parse(fs.readFileSync(this.configFile, 'utf-8')) }
      }
    } catch (e) {
      console.warn('[MarketingService] 加载持久化营销数据异常:', e)
      this.drivers = []
    }
  }

  private saveDrivers() {
    try {
      if (!fs.existsSync(this.dataDir)) fs.mkdirSync(this.dataDir, { recursive: true })
      fs.writeFileSync(this.driversFile, JSON.stringify(this.drivers, null, 2), 'utf-8')
    } catch (e) {
      console.error('[MarketingService] 持久化司机数据失败:', e)
    }
  }

  private saveCategories() {
    try {
      if (!fs.existsSync(this.dataDir)) fs.mkdirSync(this.dataDir, { recursive: true })
      fs.writeFileSync(this.categoriesFile, JSON.stringify(this.categories, null, 2), 'utf-8')
    } catch (e) {
      console.error('[MarketingService] 持久化分类数据失败:', e)
    }
  }

  private saveConfig() {
    try {
      if (!fs.existsSync(this.dataDir)) fs.mkdirSync(this.dataDir, { recursive: true })
      fs.writeFileSync(this.configFile, JSON.stringify(this.config, null, 2), 'utf-8')
    } catch (e) {
      console.error('[MarketingService] 持久化配置数据失败:', e)
    }
  }

  // 1. 全局品牌、管家与宣传片配置
  private config: MarketingConfig = {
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
    popupNoticeContent: '我们全车队均持有日本国土交通省正式核发的绿牌旅客运输营运资质，配备法定高额商业乘客座席意外险，全员在日驾龄5年以上，绝不使用任何非法黑车白牌。车舱全面深度消毒与无烟处理，提供矿泉水、车载高速Wi-Fi与雨伞等完备礼遇。',
    updatedAt: new Date().toISOString(),
  }

  // 2. 城市与分类标签
  private categories: CategoryTag[] = [
    { id: 'CAT-ALL', name: '全部', code: 'all', sortOrder: 1, isEnabled: true, createdAt: '2026-10-18' },
    { id: 'CAT-FUJI', name: '富士山·箱根', code: 'fuji', sortOrder: 2, isEnabled: true, createdAt: '2026-10-18' },
    { id: 'CAT-KANSAI', name: '京都·奈良', code: 'kansai', sortOrder: 3, isEnabled: true, createdAt: '2026-10-18' },
    { id: 'CAT-HOKKAIDO', name: '北海道', code: 'hokkaido', sortOrder: 4, isEnabled: true, createdAt: '2026-10-18' },
    { id: 'CAT-AIRPORT', name: '东京·接送机', code: 'airport', sortOrder: 5, isEnabled: true, createdAt: '2026-10-18' },
  ]

  // 3. 金牌在日司导库 (清空所有虚拟假数据，支持用户自己真实配置与磁盘持久化)
  private drivers: Driver[] = []

  // ================= 1. 全局营销配置接口 =================
  getConfig(): MarketingConfig {
    return this.config
  }

  updateConfig(dto: UpdateMarketingConfigDto): MarketingConfig {
    this.config = {
      ...this.config,
      ...dto,
      updatedAt: new Date().toISOString(),
    }
    this.saveConfig()
    return this.config
  }

  // ================= 2. 目的地分类标签接口 =================
  getCategories(): CategoryTag[] {
    return this.categories.sort((a, b) => a.sortOrder - b.sortOrder)
  }

  createCategory(dto: CreateCategoryDto): CategoryTag {
    const newTag: CategoryTag = {
      id: `CAT-${Date.now().toString(36).toUpperCase()}`,
      name: dto.name,
      code: dto.code,
      sortOrder: dto.sortOrder ?? (this.categories.length + 1),
      isEnabled: dto.isEnabled ?? true,
      createdAt: new Date().toISOString().split('T')[0],
    }
    this.categories.push(newTag)
    this.saveCategories()
    return newTag
  }

  updateCategory(id: string, dto: UpdateCategoryDto): CategoryTag {
    const idx = this.categories.findIndex((c) => c.id === id)
    if (idx === -1) throw new NotFoundException(`分类 ${id} 未找到`)
    this.categories[idx] = {
      ...this.categories[idx],
      ...dto,
    }
    this.saveCategories()
    return this.categories[idx]
  }

  deleteCategory(id: string): { success: boolean } {
    const idx = this.categories.findIndex((c) => c.id === id)
    if (idx === -1) throw new NotFoundException(`分类 ${id} 未找到`)
    this.categories.splice(idx, 1)
    this.saveCategories()
    return { success: true }
  }

  // ================= 3. 金牌司导库接口 =================
  getDrivers(onlyFeatured = false): Driver[] {
    let list = this.drivers
    if (onlyFeatured) {
      list = list.filter((d) => d.isFeatured && (!d.status || d.status === 'active'))
    }
    return list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  }

  getDriverById(id: string): Driver {
    const driver = this.drivers.find((d) => d.id === id)
    if (!driver) throw new NotFoundException(`司导 ${id} 未找到`)
    return driver
  }

  createDriver(dto: CreateDriverDto): Driver {
    const newDriver: Driver = {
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
      sortOrder: dto.sortOrder ?? (this.drivers.length + 1),
      status: dto.status || 'active',
      createdAt: new Date().toISOString().split('T')[0],
    }
    this.drivers.push(newDriver)
    this.saveDrivers()
    return newDriver
  }

  updateDriver(id: string, dto: UpdateDriverDto): Driver {
    const idx = this.drivers.findIndex((d) => d.id === id)
    if (idx === -1) throw new NotFoundException(`司导 ${id} 未找到`)
    this.drivers[idx] = {
      ...this.drivers[idx],
      ...dto,
    }
    this.saveDrivers()
    return this.drivers[idx]
  }

  deleteDriver(id: string): { success: boolean } {
    const idx = this.drivers.findIndex((d) => d.id === id)
    if (idx === -1) throw new NotFoundException(`司导 ${id} 未找到`)
    this.drivers.splice(idx, 1)
    this.saveDrivers()
    return { success: true }
  }

  toggleDriverFeatured(id: string): Driver {
    const driver = this.getDriverById(id)
    driver.isFeatured = !driver.isFeatured
    this.saveDrivers()
    return driver
  }

  // ================= 4. 移动端/小程序聚合包接口 =================
  getHomeMarketingBundle() {
    return {
      config: this.getConfig(),
      categories: this.getCategories().filter((c) => c.isEnabled),
      featuredDrivers: this.getDrivers(true),
    }
  }
}
