import { Injectable, NotFoundException } from '@nestjs/common'
import * as fs from 'fs'
import * as path from 'path'
import { MarketingConfig, CategoryTag, Driver, Banner } from './entities/marketing.entity.js'
import {
  UpdateMarketingConfigDto,
  CreateCategoryDto,
  UpdateCategoryDto,
  CreateDriverDto,
  UpdateDriverDto,
  CreateBannerDto,
  UpdateBannerDto,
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

  private get bannersFile() {
    return path.join(this.dataDir, 'banners.json')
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
      if (fs.existsSync(this.bannersFile)) {
        this.banners = JSON.parse(fs.readFileSync(this.bannersFile, 'utf-8'))
      } else {
        this.initDefaultBanners()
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

  // ================= 5. 首页轮播图与富文本图文详情管理 =================
  private banners: Banner[] = []

  private initDefaultBanners() {
    this.banners = [
      {
        id: 'banner_fleet_01',
        title: '日本国交省正规绿牌营运车队全景实录',
        subTitle: '100% 官方商业绿牌 · 法定高额商业险 · 奢华私享出行',
        imageUrl: 'https://charter.kkjss.top/storage/routes/kyoto_01.jpg',
        tag: '',
        sortOrder: 1,
        isEnabled: true,
        richContent: `
          <div style="font-size: 15px; line-height: 1.8; color: #333333;">
            <h2 style="font-size: 20px; font-weight: 700; color: #111111; margin-bottom: 12px; border-left: 4px solid #D4AF37; padding-left: 10px;">日本国交省许可绿牌车队 · 尊荣安全背书</h2>
            <p style="margin-bottom: 14px;">雅行日本（Miyabi Japan VIP Charter）隶属于日本正规客运交通运输资质实体，旗下全量营运车辆均持有日本国土交通省正式核发的<b>“绿底白字”正规客运机动车绿牌营运资质（緑ナンバー）</b>。</p>
            <div style="background: #F8F8F7; border-radius: 10px; padding: 14px; margin: 16px 0; border: 1px solid #ECECEC;">
              <h3 style="font-size: 16px; font-weight: 600; color: #111111; margin-bottom: 8px;">三大核心法律与服务保障：</h3>
              <ul style="padding-left: 20px; margin: 0; color: #555555;">
                <li style="margin-bottom: 6px;"><b>法定高额商业险：</b>全车每一座席均配备法定全额无上限乘客意外伤害责任保险；</li>
                <li style="margin-bottom: 6px;"><b>严禁非法白牌黑车：</b>日本法律严禁私家车（白牌）从事有偿载客营运，正规绿牌保障出入境与出行绝无扣车遣返风险；</li>
                <li><b>专业二种免许司导：</b>所有专职司机均持有日本警察厅核发的“第二种机动车免许”及中日双语专业通译资质。</li>
              </ul>
            </div>
            <p style="margin-bottom: 14px;">我们旗下配备丰田埃尔法 VIP（Alphard 40系 Executive Lounge）、雷克萨斯 LM500h、海狮 VIP 定制商务舱以及丰田考斯特（Coaster）豪华接待车队，全程为您提供私密、从容、尊崇的在日旅行体验。</p>
          </div>
        `,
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
        richContent: `
          <div style="font-size: 15px; line-height: 1.8; color: #333333;">
            <h2 style="font-size: 20px; font-weight: 700; color: #111111; margin-bottom: 12px; border-left: 4px solid #D4AF37; padding-left: 10px;">富士灵峰与名汤箱根 · 10小时纯享私人专车</h2>
            <p style="margin-bottom: 14px;">告别走马观花式的传统跟团与繁琐的新干线换乘，尊享专属司导专车从东京市区酒店直达富士山核心绝景区域。</p>
            <div style="background: #F8F8F7; border-radius: 10px; padding: 14px; margin: 16px 0; border: 1px solid #ECECEC;">
              <h3 style="font-size: 16px; font-weight: 600; color: #111111; margin-bottom: 8px;">定制私享路线精选：</h3>
              <p style="margin: 0 0 6px 0; color: #555555;">📍 <b>新仓山浅间公园：</b>五重塔与富士雪冠经典名画同框机位；</p>
              <p style="margin: 0 0 6px 0; color: #555555;">📍 <b>河口湖大石公园：</b>四季花海漫步，远眺波光倒影之逆富士；</p>
              <p style="margin: 0 0 6px 0; color: #555555;">📍 <b>箱根芦之湖与海贼船：</b>穿行水上红色鸟居，遥望火山硫磺大涌谷；</p>
              <p style="margin: 0; color: #555555;">📍 <b>秘境日归温泉推荐：</b>司导私享推荐私汤包厢，洗去旅途疲倦。</p>
            </div>
            <p style="margin-bottom: 14px;">10小时包车行程支持根据当天天气与富士山能见度灵活微调，司导全程中文随行沟通，协助拍摄高品质家庭与商务旅拍照片。</p>
          </div>
        `,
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
        richContent: `
          <div style="font-size: 15px; line-height: 1.8; color: #333333;">
            <h2 style="font-size: 20px; font-weight: 700; color: #111111; margin-bottom: 12px; border-left: 4px solid #D4AF37; padding-left: 10px;">跨国航班到达 · 尊贵从容的第一站</h2>
            <p style="margin-bottom: 14px;">无论降落在东京成田机场（NRT）、羽田机场（HND）或是大阪关西机场（KIX），您的金牌司导均会提前 20 分钟抵达贵宾到达大厅，手持尊贵姓名标牌静候您的到来。</p>
            <div style="background: #F8F8F7; border-radius: 10px; padding: 14px; margin: 16px 0; border: 1px solid #ECECEC;">
              <h3 style="font-size: 16px; font-weight: 600; color: #111111; margin-bottom: 8px;">无忧接机礼遇标准：</h3>
              <ul style="padding-left: 20px; margin: 0; color: #555555;">
                <li style="margin-bottom: 6px;"><b>航班延误免费守候：</b>系统自动对接民航雷达数据，航班晚点自动顺延等待时间，不产生额外等候附加费；</li>
                <li style="margin-bottom: 6px;"><b>90分钟超长免费等待：</b>国际航班落地后提供 90 分钟免费通关等待时长；</li>
                <li><b>行李管家式装载：</b>司导全流程协助搬运大件行李与高尔夫球包，直达酒店前台大堂办理入住。</li>
              </ul>
            </div>
          </div>
        `,
        createdAt: '2026-10-30',
        updatedAt: '2026-10-30',
      },
    ]
    this.saveBanners()
  }

  private saveBanners() {
    try {
      if (!fs.existsSync(this.dataDir)) fs.mkdirSync(this.dataDir, { recursive: true })
      fs.writeFileSync(this.bannersFile, JSON.stringify(this.banners, null, 2), 'utf-8')
    } catch (e) {
      console.error('[MarketingService] 持久化轮播图数据失败:', e)
    }
  }

  getBanners(): Banner[] {
    return this.banners
      .filter((b) => b.isEnabled !== false)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  }

  getAdminBanners(): Banner[] {
    return [...this.banners].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  }

  getBannerById(id: string): Banner {
    const banner = this.banners.find((b) => b.id === id)
    if (!banner) throw new NotFoundException(`未找到目标轮播图 (ID: ${id})`)
    return banner
  }

  createBanner(dto: CreateBannerDto): Banner {
    const newBanner: Banner = {
      id: `banner_${Date.now()}`,
      title: dto.title,
      subTitle: dto.subTitle || '',
      imageUrl: dto.imageUrl,
      tag: dto.tag || '',
      sortOrder: Number(dto.sortOrder || this.banners.length + 1),
      isEnabled: dto.isEnabled !== false,
      richContent: dto.richContent || '',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    }
    this.banners.push(newBanner)
    this.saveBanners()
    return newBanner
  }

  updateBanner(id: string, dto: UpdateBannerDto): Banner {
    const banner = this.getBannerById(id)
    if (dto.title !== undefined) banner.title = dto.title
    if (dto.subTitle !== undefined) banner.subTitle = dto.subTitle
    if (dto.imageUrl !== undefined) banner.imageUrl = dto.imageUrl
    if (dto.tag !== undefined) banner.tag = dto.tag
    if (dto.sortOrder !== undefined) banner.sortOrder = Number(dto.sortOrder)
    if (dto.isEnabled !== undefined) banner.isEnabled = dto.isEnabled
    if (dto.richContent !== undefined) banner.richContent = dto.richContent
    banner.updatedAt = new Date().toISOString().split('T')[0]

    this.saveBanners()
    return banner
  }

  deleteBanner(id: string): { success: boolean } {
    const index = this.banners.findIndex((b) => b.id === id)
    if (index === -1) throw new NotFoundException(`未找到目标轮播图 (ID: ${id})`)
    this.banners.splice(index, 1)
    this.saveBanners()
    return { success: true }
  }

  toggleBanner(id: string): Banner {
    const banner = this.getBannerById(id)
    banner.isEnabled = !banner.isEnabled
    banner.updatedAt = new Date().toISOString().split('T')[0]
    this.saveBanners()
    return banner
  }
}
