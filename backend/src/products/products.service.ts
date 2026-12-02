import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import * as fs from 'fs'
import * as path from 'path'
import { ProductEntity, ProductRoute } from './entities/product.entity.js'
import { CreateProductDto, UpdateProductDto, QueryProductDto } from './dto/product.dto.js'

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>
  ) {}

  private get dataDir() {
    return path.resolve(process.cwd(), 'data')
  }

  private get productsFile() {
    return path.join(this.dataDir, 'products.json')
  }

  async onModuleInit() {
    const count = await this.productRepo.count()
    if (count === 0) {
      let seedList: ProductRoute[] = []
      try {
        if (fs.existsSync(this.productsFile)) {
          const data = JSON.parse(fs.readFileSync(this.productsFile, 'utf-8'))
          if (Array.isArray(data) && data.length > 0) {
            seedList = data
          }
        }
      } catch (e) {
        console.warn('[ProductsService] 读取历史 products.json 失败，使用默认种子:', e)
      }
      if (seedList.length === 0) {
        seedList = this.getDefaultSeedProducts()
      }
      await this.productRepo.save(seedList)
    }
  }

  private toRoute(entity: ProductEntity): ProductRoute {
    return {
      ...entity,
      originalPrice: Number(entity.originalPrice),
      discountRate: Number(entity.discountRate),
      memberPrice: Number(entity.memberPrice),
      overtimeRate: Number(entity.overtimeRate),
      extraKmRate: Number(entity.extraKmRate),
      categoryCodes: entity.categoryCodes || [],
      images: entity.images || [],
      vehicleModels: entity.vehicleModels || [],
      amenities: entity.amenities || [],
      highlights: entity.highlights || [],
      itinerary: entity.itinerary || [],
      priceIncluded: entity.priceIncluded || [],
      priceExcluded: entity.priceExcluded || [],
    }
  }

  private getDefaultSeedProducts(): ProductRoute[] {
    return [
      {
            id: "PRD-FUJI-HAKONE-01",
            title: "富士山·箱根 深度全景尊享一日包车游",
            subTitle: "河口湖水波映雪峰 · 新仓山浅间公园 · 箱根神社水上鸟居",
            departureCity: "东京",
            destinationCity: "富士山/箱根",
            categoryCodes: [
                  "all",
                  "fuji",
                  "custom"
            ],
            serviceType: "day_charter",
            coverImage: "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=1200&auto=format&fit=crop&q=80",
            images: [
                  "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1578637387939-43c525550085?w=1200&auto=format&fit=crop&q=80"
            ],
            currency: "CNY",
            originalPrice: 4200,
            isMemberDiscount: true,
            discountRate: 0.88,
            memberPrice: 3696,
            overtimeRate: 260,
            extraKmRate: 15,
            vehicleModels: [
                  "丰田埃尔法 VIP 7座",
                  "雷克萨斯 LM500h"
            ],
            maxPassengers: 6,
            maxLuggages: 4,
            amenities: [
                  "车载高速Wi-Fi",
                  "天然矿泉水",
                  "儿童安全座椅",
                  "中日双语司机兼导游"
            ],
            highlights: [
                  "新仓山浅间公园俯瞰富士全景",
                  "箱根平和鸟居水上仙境",
                  "大涌谷黑玉子长寿泉",
                  "河口湖大石公园四季花海"
            ],
            itinerary: [
                  {
                        time: "08:30",
                        title: "东京市区酒店上门贵宾接驾",
                        desc: "专车专职司导准时在酒店大堂候客，协助搬运行李"
                  },
                  {
                        time: "10:30",
                        title: "新仓山浅间公园",
                        desc: "登顶俯瞰五重塔与雄浑富士山交相辉映的绝美国风名信片机位"
                  },
                  {
                        time: "12:00",
                        title: "河口湖畔日式怀石午餐 & 大石公园漫步",
                        desc: "品尝山梨在地乡土馎饦料理或湖畔景致私享美食"
                  },
                  {
                        time: "14:30",
                        title: "箱根大涌谷 & 箱根神社平和鸟居",
                        desc: "感受硫磺热海地热奇观，在芦之湖水上红色鸟居祈福"
                  },
                  {
                        time: "17:30",
                        title: "启程返航东京市区",
                        desc: "全程平稳舒适送返住处或指定银座商圈"
                  }
            ],
            priceIncluded: [
                  "全天 10 小时车辆使用费及燃油费",
                  "全程高速道路过路费及指定停车费",
                  "中日双语金牌司导全天陪同服务费"
            ],
            priceExcluded: [
                  "个人餐食及景点门票费用",
                  "超时服务费 (超过10小时按 260 元/小时计)"
            ],
            cancelPolicy: "出行前 48 小时可免费取消；24-48 小时收取 50% 违约金；24 小时以内取消不退款。",
            status: "active",
            sortOrder: 1,
            isHotRecommend: true,
            createdAt: "2026-10-28",
            updatedAt: "2026-10-28"
      },
      {
            id: "PRD-KYOTO-NARA-02",
            title: "京都·奈良 千年古都与灵鹿寻迹一日包车游",
            subTitle: "金阁辉映镜湖池 · 伏见稻荷千本鸟居 · 奈良若草山下与灵鹿相遇",
            departureCity: "京都/大阪",
            destinationCity: "奈良/京都",
            categoryCodes: [
                  "all",
                  "kansai",
                  "culture"
            ],
            serviceType: "day_charter",
            coverImage: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200&auto=format&fit=crop&q=80",
            images: [
                  "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80"
            ],
            currency: "CNY",
            originalPrice: 4300,
            isMemberDiscount: true,
            discountRate: 0.88,
            memberPrice: 3784,
            overtimeRate: 260,
            extraKmRate: 15,
            vehicleModels: [
                  "丰田世纪 Century VIP",
                  "丰田埃尔法 VIP 7座"
            ],
            maxPassengers: 6,
            maxLuggages: 4,
            amenities: [
                  "车载高速Wi-Fi",
                  "天然矿泉水",
                  "车载冰箱冰镇绿茶",
                  "雨伞/遮阳伞配备"
            ],
            highlights: [
                  "金阁寺绝美镜湖倒影",
                  "伏见稻荷千本鸟居探秘",
                  "奈良公园与神鹿温情邂逅",
                  "岚山竹林小径静谧漫步"
            ],
            itinerary: [
                  {
                        time: "09:00",
                        title: "大阪/京都酒店 VIP 接驾",
                        desc: "专属司导准时迎候，登车出发"
                  },
                  {
                        time: "09:45",
                        title: "伏见稻荷大社 · 千本鸟居",
                        desc: "探访红霞般连绵壮观的稻荷神道鸟居长廊"
                  },
                  {
                        time: "11:45",
                        title: "金阁寺 (鹿苑寺)",
                        desc: "驻足镜湖池畔，领略金碧辉煌的足利义满将军古刹遗风"
                  },
                  {
                        time: "13:30",
                        title: "奈良公园 · 春日大社",
                        desc: "在若草山脚下与古老神鹿亲切互动喂食仙贝，参拜千灯春日大社"
                  },
                  {
                        time: "17:00",
                        title: "专车送返京都或大阪酒店",
                        desc: "舒适返程，结束充实而雅致的古都一日巡礼"
                  }
            ],
            priceIncluded: [
                  "全天 10 小时车辆使用费及燃油费",
                  "全程高速道路过路费及指定停车费",
                  "中日双语专业司导服务费"
            ],
            priceExcluded: [
                  "个人餐食及景点门票费用",
                  "超时服务费 (超过10小时按 260 元/小时计)"
            ],
            cancelPolicy: "出发前 48 小时可免费取消。",
            status: "active",
            sortOrder: 2,
            isHotRecommend: true,
            createdAt: "2026-10-28",
            updatedAt: "2026-10-28"
      },
      {
            id: "PRD-TOKYO-CITY-03",
            title: "东京市区 艺术筑梦与名流繁华极上专车包车",
            subTitle: "浅草晴空古今交织 · 银座名品街VIP管家接驳 · 涩谷SKY云端鸟瞰",
            departureCity: "东京",
            destinationCity: "东京市区",
            categoryCodes: [
                  "all",
                  "tokyo",
                  "shopping"
            ],
            serviceType: "day_charter",
            coverImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1200&auto=format&fit=crop&q=80",
            images: [
                  "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=1200&auto=format&fit=crop&q=80"
            ],
            currency: "CNY",
            originalPrice: 3600,
            isMemberDiscount: true,
            discountRate: 0.88,
            memberPrice: 3168,
            overtimeRate: 260,
            extraKmRate: 15,
            vehicleModels: [
                  "雷克萨斯 LM500h 四座御爵版",
                  "丰田埃尔法 VIP 7座"
            ],
            maxPassengers: 6,
            maxLuggages: 4,
            amenities: [
                  "车载高速Wi-Fi",
                  "天然矿泉水",
                  "定制遮光帘与私密后舱",
                  "手机快充线"
            ],
            highlights: [
                  "浅草寺与晴空塔古今交融",
                  "银座名品街VIP管家接驳",
                  "涩谷SHIBUYA SKY天际鸟瞰",
                  "六本木森美术馆私享艺术"
            ],
            itinerary: [
                  {
                        time: "09:30",
                        title: "东京酒店或指定地点迎宾",
                        desc: "豪华商务车恭候出发"
                  },
                  {
                        time: "10:00",
                        title: "浅草寺 · 雷门与仲见世商店街",
                        desc: "感受东京都内最古老江户寺庙香火与传统人形烧"
                  },
                  {
                        time: "12:30",
                        title: "银座贵宾私享午餐与名流商圈购物",
                        desc: "高端百货专车随行接送，免去大包小包提携负担"
                  },
                  {
                        time: "15:30",
                        title: "SHIBUYA SKY 涩谷天际展望台",
                        desc: "站在 229 米露天平台将东京塔、富士山与大十字路口尽收眼底"
                  },
                  {
                        time: "18:00",
                        title: "专车送返酒店或米其林餐厅",
                        desc: "全日贵宾专属行程圆满闭环"
                  }
            ],
            priceIncluded: [
                  "全天 10 小时车辆使用及燃油费",
                  "停车费与司导服务费"
            ],
            priceExcluded: [
                  "个人餐食消费与门票",
                  "超时服务费"
            ],
            cancelPolicy: "出发前 48 小时可免费取消。",
            status: "active",
            sortOrder: 3,
            isHotRecommend: true,
            createdAt: "2026-10-28",
            updatedAt: "2026-10-28"
      },
      {
            id: "PRD-HOKKAIDO-04",
            title: "北海道 浪漫小樽与美瑛富良野四季全景游",
            subTitle: "小樽运河煤油灯影 · 美瑛青池神话幻蓝 · 富良野七彩花田如茵",
            departureCity: "札幌",
            destinationCity: "小樽/富良野",
            categoryCodes: [
                  "all",
                  "hokkaido",
                  "nature"
            ],
            serviceType: "day_charter",
            coverImage: "https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&auto=format&fit=crop&q=80",
            images: [
                  "https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1578637387939-43c525550085?w=1200&auto=format&fit=crop&q=80"
            ],
            currency: "CNY",
            originalPrice: 4800,
            isMemberDiscount: true,
            discountRate: 0.88,
            memberPrice: 4224,
            overtimeRate: 300,
            extraKmRate: 18,
            vehicleModels: [
                  "丰田海狮 VIP 商务舱 9座",
                  "丰田埃尔法 4WD 四驱版"
            ],
            maxPassengers: 8,
            maxLuggages: 6,
            amenities: [
                  "车载高速Wi-Fi",
                  "天然矿泉水",
                  "冬季雪胎全装配",
                  "温热毛巾"
            ],
            highlights: [
                  "小樽运河浪漫煤油灯漫步",
                  "美瑛青池神话般幻境青蓝",
                  "富良野七彩花田如锦织地",
                  "白色恋人巧克力梦工厂"
            ],
            itinerary: [
                  {
                        time: "08:30",
                        title: "札幌市区酒店登车迎宾",
                        desc: "专职老道北海道雪道绿牌司机候客"
                  },
                  {
                        time: "09:30",
                        title: "浪漫小樽运河与八音盒堂",
                        desc: "探访红砖仓库群与八音盒手作梦境"
                  },
                  {
                        time: "12:30",
                        title: "小樽政寿司或富良野哈密瓜咖喱私飨",
                        desc: "品尝北方大地顶级海鲜与时令生鲜"
                  },
                  {
                        time: "14:30",
                        title: "美瑛白金青池与四季彩之丘",
                        desc: "移步换景，目睹如宝石般纯净澄澈的池水"
                  },
                  {
                        time: "17:30",
                        title: "安全平稳送返札幌市区酒店",
                        desc: "满载北国浪漫回忆归程"
                  }
            ],
            priceIncluded: [
                  "全天 10 小时车辆使用费及燃油费",
                  "全程高速费与停车费",
                  "专业司导服务"
            ],
            priceExcluded: [
                  "个人餐食及门票",
                  "超时服务费"
            ],
            cancelPolicy: "出发前 48 小时可免费取消。",
            status: "active",
            sortOrder: 4,
            isHotRecommend: true,
            createdAt: "2026-10-28",
            updatedAt: "2026-10-28"
      },
      {
            id: "PRD-AIRPORT-TRANSFER-05",
            title: "成田 / 羽田 / 关西国际机场 专机级极速尊享接送机",
            subTitle: "航班实时雷达跟踪 · 免费等待90分钟 · 豪华商务车专享到达口举牌迎宾",
            departureCity: "东京/大阪",
            destinationCity: "羽田/成田/关西机场",
            categoryCodes: [
                  "all",
                  "airport",
                  "business"
            ],
            serviceType: "airport_transfer",
            coverImage: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&auto=format&fit=crop&q=80",
            images: [
                  "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&auto=format&fit=crop&q=80",
                  "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&auto=format&fit=crop&q=80"
            ],
            currency: "CNY",
            originalPrice: 2200,
            isMemberDiscount: true,
            discountRate: 0.88,
            memberPrice: 1936,
            overtimeRate: 260,
            extraKmRate: 15,
            vehicleModels: [
                  "丰田埃尔法 VIP 7座",
                  "考斯特 VIP 豪华商务"
            ],
            maxPassengers: 6,
            maxLuggages: 5,
            amenities: [
                  "航班实时雷达追踪",
                  "到达口尊享举牌迎宾",
                  "天然矿泉水",
                  "行李搬运专员级服务"
            ],
            highlights: [
                  "航班实时雷达跟踪免费等待90分",
                  "到达口尊贵举牌迎宾",
                  "中日双语司导协助行李搬运",
                  "无缝直达东京/大阪各大星级酒店"
            ],
            itinerary: [
                  {
                        time: "落地前",
                        title: "管家实时监控航班实际进港时间",
                        desc: "即便航班延误也绝不加收等待费"
                  },
                  {
                        time: "出关时",
                        title: "到达大厅专人定制举牌迎宾",
                        desc: "尊贵礼貌相迎，接过沉重行李"
                  },
                  {
                        time: "行程中",
                        title: "专车平稳直达指定住所/酒店大堂",
                        desc: "无缝接入东京/关西核心商圈或下榻处"
                  }
            ],
            priceIncluded: [
                  "单程接机/送机全包车辆与燃油费",
                  "机场指定停车费及高速通行费",
                  "司导举牌迎宾与行李搬运费"
            ],
            priceExcluded: [
                  "额外增加经停点产生的绕路费"
            ],
            cancelPolicy: "出发前 24 小时可免费取消。",
            status: "active",
            sortOrder: 5,
            isHotRecommend: true,
            createdAt: "2026-10-28",
            updatedAt: "2026-10-28"
      }
]
  }
  async findAll(query: QueryProductDto): Promise<ProductRoute[]> {
    const rows = await this.productRepo.find({ order: { sortOrder: 'ASC' } })
    let list = rows.map((r) => this.toRoute(r))

    if (query.category && query.category !== 'all') {
      const cat = query.category
      list = list.filter((p) => p.categoryCodes.includes(cat))
    }

    if (query.status) {
      list = list.filter((p) => p.status === query.status)
    }

    if (query.keyword) {
      const kw = query.keyword.toLowerCase()
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(kw) ||
          p.destinationCity.toLowerCase().includes(kw) ||
          p.departureCity.toLowerCase().includes(kw)
      )
    }

    return list
  }

  async findOne(id: string): Promise<ProductRoute> {
    const item = await this.productRepo.findOne({ where: { id } })
    if (!item) throw new NotFoundException(`商品线路 ${id} 未找到`)
    return this.toRoute(item)
  }

  async create(dto: CreateProductDto): Promise<ProductRoute> {
    const isDiscount = dto.isMemberDiscount ?? true
    const rate = dto.discountRate ?? 0.8
    const calcPrice = (price: number, r: number, disc: boolean) => {
      if (!disc) return price
      const val = price * r
      return val < 1 ? Number(val.toFixed(2)) : Math.round(val)
    }
    const memberPrice = calcPrice(dto.originalPrice, rate, isDiscount)
    const count = await this.productRepo.count()
    const today = new Date().toISOString().split('T')[0]

    const entity = this.productRepo.create({
      id: `PRD-${Date.now().toString(36).toUpperCase()}`,
      title: dto.title,
      subTitle: dto.subTitle || '',
      departureCity: dto.departureCity,
      destinationCity: dto.destinationCity,
      categoryCodes: dto.categoryCodes || ['all'],
      serviceType: dto.serviceType || 'day_charter',
      coverImage: dto.coverImage,
      images: dto.images || [dto.coverImage],
      currency: dto.currency || 'CNY',
      originalPrice: dto.originalPrice,
      isMemberDiscount: isDiscount,
      discountRate: rate,
      memberPrice,
      overtimeRate: dto.overtimeRate ?? 260,
      extraKmRate: dto.extraKmRate ?? 15,
      vehicleModels: dto.vehicleModels || ['丰田埃尔法7座'],
      maxPassengers: dto.maxPassengers ?? 6,
      maxLuggages: dto.maxLuggages ?? 4,
      amenities: dto.amenities || ['车载高速Wi-Fi', '天然矿泉水', '儿童安全座椅'],
      highlights: dto.highlights || [],
      itinerary: dto.itinerary || [],
      priceIncluded: dto.priceIncluded || ['专车车辆及燃油费', '高速费', '司导服务费'],
      priceExcluded: dto.priceExcluded || ['个人餐饮门票'],
      cancelPolicy: dto.cancelPolicy || '出发前48小时免费取消。',
      status: dto.status || 'active',
      sortOrder: dto.sortOrder ?? count + 1,
      isHotRecommend: dto.isHotRecommend ?? true,
      createdAt: today,
      updatedAt: today,
    })

    const saved = await this.productRepo.save(entity)
    return this.toRoute(saved)
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductRoute> {
    const current = await this.productRepo.findOne({ where: { id } })
    if (!current) throw new NotFoundException(`商品线路 ${id} 未找到`)

    const originalPrice = dto.originalPrice ?? Number(current.originalPrice)
    const isDiscount = dto.isMemberDiscount ?? current.isMemberDiscount
    const rate = dto.discountRate ?? Number(current.discountRate ?? 0.8)
    const calcPrice = (price: number, r: number, disc: boolean) => {
      if (!disc) return price
      const val = price * r
      return val < 1 ? Number(val.toFixed(2)) : Math.round(val)
    }
    const memberPrice = calcPrice(originalPrice, rate, isDiscount)

    Object.assign(current, {
      ...dto,
      originalPrice,
      isMemberDiscount: isDiscount,
      discountRate: rate,
      memberPrice,
      updatedAt: new Date().toISOString().split('T')[0],
    })

    const saved = await this.productRepo.save(current)
    return this.toRoute(saved)
  }

  async remove(id: string): Promise<{ success: boolean }> {
    const res = await this.productRepo.delete({ id })
    if (!res.affected) throw new NotFoundException(`商品线路 ${id} 未找到`)
    return { success: true }
  }

  async toggleStatus(id: string): Promise<ProductRoute> {
    const product = await this.productRepo.findOne({ where: { id } })
    if (!product) throw new NotFoundException(`商品线路 ${id} 未找到`)
    product.status = product.status === 'active' ? 'draft' : 'active'
    product.updatedAt = new Date().toISOString().split('T')[0]
    const saved = await this.productRepo.save(product)
    return this.toRoute(saved)
  }

  async toggleRecommend(id: string): Promise<ProductRoute> {
    const product = await this.productRepo.findOne({ where: { id } })
    if (!product) throw new NotFoundException(`商品线路 ${id} 未找到`)
    product.isHotRecommend = !product.isHotRecommend
    product.updatedAt = new Date().toISOString().split('T')[0]
    const saved = await this.productRepo.save(product)
    return this.toRoute(saved)
  }
}
