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
  currency: 'CNY' | 'JPY'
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
