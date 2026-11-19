import axios from 'axios'
import type { UserItem } from '@/features/menu-management/users/types'
import type { MenuItem } from '@/features/menu-management/menus/types'
import type { RoleItem, PermissionNode } from '@/features/menu-management/roles/types'
import type { FieldDefinition, FieldOptionItem } from '@/features/menu-management/fields/types'

const http = axios.create({
  baseURL: '/api',
  timeout: 60000, // 通用接口 60 秒超时
  headers: {
    'Content-Type': 'application/json',
  },
})

http.interceptors.request.use((config) => {
  console.log(
    `%c📡 [API 请求] %c${config.method?.toUpperCase()} %c/api${config.url}`,
    'background: #2563eb; color: #fff; padding: 2px 6px; border-radius: 4px; font-weight: bold;',
    'color: #2563eb; font-weight: bold; margin-left: 4px;',
    'color: #64748b; font-weight: normal;'
  )
  return config
})

http.interceptors.response.use(
  (response) => {
    console.log(
      `%c✅ [API 响应 200] %c/api${response.config.url}`,
      'background: #16a34a; color: #fff; padding: 2px 6px; border-radius: 4px; font-weight: bold;',
      'color: #16a34a; font-weight: bold; margin-left: 4px;',
      response.data
    )
    // Backend wraps response in { code: 200, message: 'success', data: ... }
    if (response.data && response.data.code === 200 && response.data.data !== undefined) {
      return response.data.data
    }
    return response.data
  },
  (error) => {
    console.error('❌ [API 异常]:', error)
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (data: { username: string; password: string }): Promise<{ accessToken: string; user: any }> =>
    http.post('/auth/login', data),
}

export const usersApi = {
  list: (params?: { query?: string; role?: string; status?: string }): Promise<UserItem[]> =>
    http.get('/users', { params }),
  create: (data: Partial<UserItem>): Promise<UserItem> => http.post('/users', data),
  update: (id: string, data: Partial<UserItem>): Promise<UserItem> => http.put(`/users/${id}`, data),
  delete: (id: string): Promise<{ success: boolean }> => http.delete(`/users/${id}`),
  toggleStatus: (id: string): Promise<UserItem> => http.patch(`/users/${id}/status`),
  resetPassword: (id: string, newPassword?: string): Promise<{ success: boolean; message: string; tempPass: string }> =>
    http.post(`/users/${id}/reset-password`, { newPassword }),
}

export const menusApi = {
  getTree: (): Promise<MenuItem[]> => http.get('/menus'),
  getSidebar: (): Promise<MenuItem[]> => http.get('/menus/sidebar'),
  create: (data: Partial<MenuItem>): Promise<MenuItem> => http.post('/menus', data),
  update: (id: string, data: Partial<MenuItem>): Promise<MenuItem> => http.put(`/menus/${id}`, data),
  delete: (id: string): Promise<{ success: boolean }> => http.delete(`/menus/${id}`),
  toggleVisible: (id: string): Promise<MenuItem> => http.patch(`/menus/${id}/visible`),
}

export const rolesApi = {
  list: (query?: string): Promise<RoleItem[]> => http.get('/roles', { params: { query } }),
  getPermissionTree: (): Promise<PermissionNode[]> => http.get('/roles/permissions'),
  create: (data: Partial<RoleItem>): Promise<RoleItem> => http.post('/roles', data),
  update: (id: string, data: Partial<RoleItem>): Promise<RoleItem> => http.put(`/roles/${id}`, data),
  updatePermissions: (id: string, permissions: string[]): Promise<RoleItem> =>
    http.put(`/roles/${id}/permissions`, { permissions }),
  delete: (id: string): Promise<{ success: boolean }> => http.delete(`/roles/${id}`),
  toggleStatus: (id: string): Promise<RoleItem> => http.patch(`/roles/${id}/status`),
}

export const fieldsApi = {
  list: (params?: { query?: string; category?: string }): Promise<FieldDefinition[]> =>
    http.get('/fields', { params }),
  create: (data: Partial<FieldDefinition>): Promise<FieldDefinition> => http.post('/fields', data),
  update: (id: string, data: Partial<FieldDefinition>): Promise<FieldDefinition> =>
    http.put(`/fields/${id}`, data),
  delete: (id: string): Promise<{ success: boolean }> => http.delete(`/fields/${id}`),
  addOption: (fieldId: string, data: Partial<FieldOptionItem>): Promise<FieldOptionItem> =>
    http.post(`/fields/${fieldId}/options`, data),
  updateOption: (fieldId: string, optId: string, data: Partial<FieldOptionItem>): Promise<FieldOptionItem> =>
    http.put(`/fields/${fieldId}/options/${optId}`, data),
  deleteOption: (fieldId: string, optId: string): Promise<{ success: boolean }> =>
    http.delete(`/fields/${fieldId}/options/${optId}`),
  toggleOptionStatus: (fieldId: string, optId: string): Promise<FieldOptionItem> =>
    http.patch(`/fields/${fieldId}/options/${optId}/toggle`),
}

export const walletApi = {
  getDiscountTiers: (): Promise<any[]> => http.get('/wallet/discount-tiers'),
  getAdminDiscountTiers: (): Promise<any[]> => http.get('/wallet/admin/discount-tiers'),
  createDiscountTier: (data: any): Promise<any> => http.post('/wallet/admin/discount-tiers', data),
  updateDiscountTier: (id: string, data: any): Promise<any> => http.put(`/wallet/admin/discount-tiers/${id}`, data),
  deleteDiscountTier: (id: string): Promise<{ success: boolean }> => http.delete(`/wallet/admin/discount-tiers/${id}`),
  toggleDiscountTier: (id: string): Promise<any> => http.patch(`/wallet/admin/discount-tiers/${id}/toggle`),
  getTiers: (): Promise<any[]> => http.get('/wallet/tiers'),
  getAdminTiers: (): Promise<any[]> => http.get('/wallet/admin/tiers'),
  createTier: (data: any): Promise<any> => http.post('/wallet/admin/tiers', data),
  updateTier: (id: string, data: any): Promise<any> => http.put(`/wallet/admin/tiers/${id}`, data),
  deleteTier: (id: string): Promise<{ success: boolean }> => http.delete(`/wallet/admin/tiers/${id}`),
  toggleTier: (id: string): Promise<any> => http.patch(`/wallet/admin/tiers/${id}/toggle`),
  getWallet: (userId?: string): Promise<any> => http.get('/wallet', { params: { userId } }),
  getAllWallets: (): Promise<any[]> => http.get('/wallet/all'),
  getTransactions: (userId?: string): Promise<any[]> =>
    http.get('/wallet/transactions', { params: { userId } }),
  getCharterOrders: (userId?: string): Promise<any[]> =>
    http.get('/wallet/orders', { params: { userId } }),
  createRecharge: (data: any, userId?: string): Promise<any> =>
    http.post('/wallet/recharge', data, { params: { userId } }),
  mockPay: (data: { orderNo: string; result?: 'success' | 'failed' }): Promise<any> =>
    http.post('/wallet/mock-pay', data),
  deduct: (data: any, userId?: string): Promise<any> =>
    http.post('/wallet/deduct', data, { params: { userId } }),
  manualRecharge: (data: { userId: string; amount: number; bonusAmount?: number; note?: string }): Promise<any> =>
    http.post('/wallet/manual-recharge', data),
  updateMember: (userId: string, data: { userName?: string; tierName?: string; discountRate?: number; vipCardNo?: string }): Promise<any> =>
    http.put(`/wallet/member/${userId}`, data),
  createMember: (data: { username: string; userName: string; tierName?: string; discountRate?: number; initialBalance?: number; initialBonus?: number }): Promise<any> =>
    http.post('/wallet/member', data),
  resetMemberPassword: (userId: string, newPassword?: string): Promise<any> =>
    http.post(`/wallet/member/${userId}/reset-password`, { newPassword }),
  toggleMemberStatus: (userId: string, status: 'active' | 'disabled'): Promise<any> =>
    http.patch(`/wallet/member/${userId}/status`, { status }),
  deleteMember: (userId: string): Promise<{ success: boolean; message: string }> =>
    http.delete(`/wallet/member/${userId}`),
  refund: (data: { orderNo: string; refundAmount: number; reason?: string; securityPassword?: string }): Promise<any> =>
    http.post('/wallet/refund', data),
  getStats: (): Promise<any> =>
    http.get('/wallet/stats'),
}

export const marketingApi = {
  getConfig: (): Promise<any> => http.get('/marketing/config'),
  updateConfig: (data: any): Promise<any> => http.put('/marketing/config', data),
  getCategories: (): Promise<any[]> => http.get('/marketing/categories'),
  createCategory: (data: any): Promise<any> => http.post('/marketing/categories', data),
  updateCategory: (id: string, data: any): Promise<any> => http.put(`/marketing/categories/${id}`, data),
  deleteCategory: (id: string): Promise<{ success: boolean }> => http.delete(`/marketing/categories/${id}`),
  getDrivers: (featuredOnly = false): Promise<any[]> =>
    http.get('/marketing/drivers', { params: { featuredOnly } }),
  createDriver: (data: any): Promise<any> => http.post('/marketing/drivers', data),
  updateDriver: (id: string, data: any): Promise<any> => http.put(`/marketing/drivers/${id}`, data),
  deleteDriver: (id: string): Promise<{ success: boolean }> => http.delete(`/marketing/drivers/${id}`),
  toggleDriverFeatured: (id: string): Promise<any> => http.patch(`/marketing/drivers/${id}/toggle-featured`),
  getBanners: (): Promise<any[]> => http.get('/marketing/banners'),
  getAdminBanners: (): Promise<any[]> => http.get('/marketing/admin/banners'),
  getBannerById: (id: string): Promise<any> => http.get(`/marketing/banners/${id}`),
  createBanner: (data: any): Promise<any> => http.post('/marketing/banners', data),
  updateBanner: (id: string, data: any): Promise<any> => http.put(`/marketing/banners/${id}`, data),
  deleteBanner: (id: string): Promise<{ success: boolean }> => http.delete(`/marketing/banners/${id}`),
  toggleBanner: (id: string): Promise<any> => http.patch(`/marketing/banners/${id}/toggle`),
}

export const productsApi = {
  list: (params?: { category?: string; status?: string; keyword?: string }): Promise<any[]> =>
    http.get('/products', { params }),
  get: (id: string): Promise<any> => http.get(`/products/${id}`),
  create: (data: any): Promise<any> => http.post('/products', data),
  update: (id: string, data: any): Promise<any> => http.put(`/products/${id}`, data),
  delete: (id: string): Promise<{ success: boolean }> => http.delete(`/products/${id}`),
  toggleStatus: (id: string): Promise<any> => http.patch(`/products/${id}/status`),
  toggleRecommend: (id: string): Promise<any> => http.patch(`/products/${id}/recommend`),
}

export const uploadApi = {
  uploadImage: (file: File, folder = 'images'): Promise<{ url: string; key: string; size: number; mimetype: string; originalName: string }> => {
    const formData = new FormData()
    formData.append('file', file)
    return http.post('/upload/image', formData, {
      params: { folder },
      timeout: 120000, // 图片上传 2 分钟超时
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  uploadImages: (files: File[], folder = 'images'): Promise<Array<{ url: string; key: string; size: number; mimetype: string; originalName: string }>> => {
    const formData = new FormData()
    files.forEach((f) => formData.append('files', f))
    return http.post('/upload/images', formData, {
      params: { folder },
      timeout: 180000, // 多图上传 3 分钟超时
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  uploadVideo: (
    file: File,
    folder = 'videos',
    onProgress?: (percent: number) => void
  ): Promise<{ url: string; key: string; size: number; mimetype: string; originalName: string }> => {
    const formData = new FormData()
    formData.append('file', file)
    return http.post('/upload/video', formData, {
      params: { folder },
      timeout: 600000, // 视频上传延长至 10 分钟超时，避免大文件上传超时被中断
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(percent)
        }
      },
    })
  },
}
