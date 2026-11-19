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
