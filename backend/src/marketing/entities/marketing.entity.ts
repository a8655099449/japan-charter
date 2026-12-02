import { Entity, PrimaryColumn, Column } from 'typeorm'

export interface MarketingConfig {
  brandTitle: string
  brandSub: string
  qualificationTag: string
  conciergeName: string
  conciergeWechat: string
  conciergePhone: string
  conciergeQrCode: string
  conciergeHours: string
  videoTitle: string
  videoSub: string
  videoCover: string
  videoUrl: string
  videoDuration: string
  popupNoticeTitle: string
  popupNoticeContent: string
  updatedAt: string
}

export interface CategoryTag {
  id: string
  name: string
  code: string
  sortOrder: number
  isEnabled: boolean
  createdAt: string
}

export interface Driver {
  id: string
  name: string
  title: string
  avatar: string
  drivingYears: number
  rating: number
  orderCount: number
  languages: string[]
  specialtyTags: string[]
  videoUrl?: string
  videoDuration?: string
  isFeatured: boolean
  canDesignate: boolean
  sortOrder: number
  status: 'active' | 'resting' | 'disabled'
  createdAt: string
}

export interface Banner {
  id: string
  title: string
  subTitle?: string
  imageUrl: string
  tag?: string
  sortOrder: number
  isEnabled: boolean
  richContent: string
  createdAt: string
  updatedAt: string
}

@Entity('app_marketing_configs')
export class MarketingConfigEntity {
  @PrimaryColumn({ length: 32 })
  id: string

  @Column({ length: 128, default: '' })
  brandTitle: string

  @Column({ length: 128, default: '' })
  brandSub: string

  @Column({ length: 255, default: '' })
  qualificationTag: string

  @Column({ length: 128, default: '' })
  conciergeName: string

  @Column({ length: 128, default: '' })
  conciergeWechat: string

  @Column({ length: 64, default: '' })
  conciergePhone: string

  @Column({ type: 'text' })
  conciergeQrCode: string

  @Column({ length: 128, default: '' })
  conciergeHours: string

  @Column({ length: 255, default: '' })
  videoTitle: string

  @Column({ length: 255, default: '' })
  videoSub: string

  @Column({ type: 'text' })
  videoCover: string

  @Column({ type: 'text' })
  videoUrl: string

  @Column({ length: 32, default: '' })
  videoDuration: string

  @Column({ length: 255, default: '' })
  popupNoticeTitle: string

  @Column({ type: 'text' })
  popupNoticeContent: string

  @Column({ length: 64, default: '' })
  updatedAt: string
}

@Entity('app_categories')
export class CategoryTagEntity {
  @PrimaryColumn({ length: 64 })
  id: string

  @Column({ length: 64 })
  name: string

  @Column({ length: 64 })
  code: string

  @Column({ default: 1 })
  sortOrder: number

  @Column({ default: true })
  isEnabled: boolean

  @Column({ length: 32, default: '' })
  createdAt: string
}

@Entity('app_drivers')
export class DriverEntity {
  @PrimaryColumn({ length: 64 })
  id: string

  @Column({ length: 64 })
  name: string

  @Column({ length: 128, default: '' })
  title: string

  @Column({ type: 'text' })
  avatar: string

  @Column({ default: 5 })
  drivingYears: number

  @Column({ type: 'decimal', precision: 4, scale: 2, default: 5.0 })
  rating: number

  @Column({ default: 0 })
  orderCount: number

  @Column({ type: 'json' })
  languages: string[]

  @Column({ type: 'json' })
  specialtyTags: string[]

  @Column({ type: 'text', nullable: true })
  videoUrl?: string

  @Column({ length: 32, nullable: true })
  videoDuration?: string

  @Column({ default: true })
  isFeatured: boolean

  @Column({ default: true })
  canDesignate: boolean

  @Column({ default: 1 })
  sortOrder: number

  @Column({ length: 16, default: 'active' })
  status: 'active' | 'resting' | 'disabled'

  @Column({ length: 32, default: '' })
  createdAt: string
}

@Entity('app_banners')
export class BannerEntity {
  @PrimaryColumn({ length: 64 })
  id: string

  @Column({ length: 255 })
  title: string

  @Column({ length: 255, nullable: true })
  subTitle?: string

  @Column({ type: 'text' })
  imageUrl: string

  @Column({ length: 64, nullable: true })
  tag?: string

  @Column({ default: 1 })
  sortOrder: number

  @Column({ default: true })
  isEnabled: boolean

  @Column({ type: 'longtext' })
  richContent: string

  @Column({ length: 32, default: '' })
  createdAt: string

  @Column({ length: 32, default: '' })
  updatedAt: string
}
