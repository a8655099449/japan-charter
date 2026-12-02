import { Entity, PrimaryColumn, Column } from 'typeorm'

export interface ItineraryNode {
  time: string
  title: string
  desc: string
}

export interface ProductRoute {
  id: string
  title: string
  subTitle: string
  departureCity: string
  destinationCity: string
  categoryCodes: string[]
  serviceType: 'day_charter' | 'airport_transfer' | 'multi_day'
  coverImage: string
  images: string[]
  currency: 'CNY'
  originalPrice: number
  isMemberDiscount: boolean
  discountRate: number
  memberPrice: number
  overtimeRate: number
  extraKmRate: number
  vehicleModels: string[]
  maxPassengers: number
  maxLuggages: number
  amenities: string[]
  highlights: string[]
  itinerary: ItineraryNode[]
  priceIncluded: string[]
  priceExcluded: string[]
  cancelPolicy: string
  status: 'active' | 'draft' | 'archived'
  sortOrder: number
  isHotRecommend: boolean
  createdAt: string
  updatedAt: string
}

@Entity('app_products')
export class ProductEntity {
  @PrimaryColumn({ length: 64 })
  id: string

  @Column({ length: 255 })
  title: string

  @Column({ length: 255, default: '' })
  subTitle: string

  @Column({ length: 64, default: '' })
  departureCity: string

  @Column({ length: 64, default: '' })
  destinationCity: string

  @Column({ type: 'json' })
  categoryCodes: string[]

  @Column({ length: 32, default: 'day_charter' })
  serviceType: 'day_charter' | 'airport_transfer' | 'multi_day'

  @Column({ type: 'text' })
  coverImage: string

  @Column({ type: 'json' })
  images: string[]

  @Column({ length: 16, default: 'CNY' })
  currency: 'CNY'

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  originalPrice: number

  @Column({ default: true })
  isMemberDiscount: boolean

  @Column({ type: 'decimal', precision: 6, scale: 4, default: 0.8 })
  discountRate: number

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  memberPrice: number

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 260 })
  overtimeRate: number

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 15 })
  extraKmRate: number

  @Column({ type: 'json' })
  vehicleModels: string[]

  @Column({ default: 6 })
  maxPassengers: number

  @Column({ default: 4 })
  maxLuggages: number

  @Column({ type: 'json' })
  amenities: string[]

  @Column({ type: 'json' })
  highlights: string[]

  @Column({ type: 'json' })
  itinerary: ItineraryNode[]

  @Column({ type: 'json' })
  priceIncluded: string[]

  @Column({ type: 'json' })
  priceExcluded: string[]

  @Column({ type: 'text' })
  cancelPolicy: string

  @Column({ length: 16, default: 'active' })
  status: 'active' | 'draft' | 'archived'

  @Column({ default: 1 })
  sortOrder: number

  @Column({ default: true })
  isHotRecommend: boolean

  @Column({ length: 32, default: '' })
  createdAt: string

  @Column({ length: 32, default: '' })
  updatedAt: string
}
