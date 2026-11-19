const BASE_URL = 'https://charter.kkjss.top/api'

export function request<T = any>(options: {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  data?: any
  silent?: boolean
}): Promise<T> {
  return new Promise((resolve, reject) => {
    uni.request({
      url: options.url.startsWith('http') ? options.url : `${BASE_URL}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(uni.getStorageSync('auth_token')
          ? { Authorization: `Bearer ${uni.getStorageSync('auth_token')}` }
          : {}),
      },
      success: (res: any) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // 后端统一封装格式: { code: 200, message: 'success', data: ... }
          if (res.data && res.data.code === 200 && res.data.data !== undefined) {
            resolve(res.data.data)
          } else {
            resolve(res.data)
          }
        } else {
          const errMsg = res.data?.message || `请求失败 (${res.statusCode})`
          const tip = Array.isArray(errMsg) ? errMsg[0] : errMsg
          if (String(tip).includes('禁用')) {
            uni.removeStorageSync('auth_token')
            uni.removeStorageSync('auth_user')
            uni.showModal({
              title: '账号已被禁用',
              content: '您的账号已被管理员禁用，无法正常使用功能，请联系专属客服。',
              showCancel: false,
              confirmText: '我知道了',
            })
          } else if (!options.silent) {
            uni.showToast({ title: tip, icon: 'none' })
          }
          reject(res.data)
        }
      },
      fail: (err) => {
        if (!options.silent) {
          uni.showToast({ title: '网络连接异常，请检查网络', icon: 'none' })
        }
        reject(err)
      },
    })
  })
}

// 1. 营销与品牌展示接口
export const marketingApi = {
  getConfig: () => request<any>({ url: '/marketing/config' }),
  getCategories: () => request<any[]>({ url: '/marketing/categories' }),
  getDrivers: (featuredOnly: boolean = false) =>
    request<any[]>({ url: `/marketing/drivers${featuredOnly ? '?featuredOnly=true' : ''}` }),
  getDriverById: (id: string) => request<any>({ url: `/marketing/drivers/${id}` }),
  getBanners: () => request<any[]>({ url: '/marketing/banners' }),
  getBannerById: (id: string) => request<any>({ url: `/marketing/banners/${id}` }),
}

// 2. 包车线路与货架商品接口
export const productsApi = {
  getProducts: (params?: { category?: string; keyword?: string; status?: string }) => {
    const queryParts: string[] = []
    if (params?.category && params.category !== 'all') {
      queryParts.push(`category=${encodeURIComponent(params.category)}`)
    }
    if (params?.keyword) {
      queryParts.push(`keyword=${encodeURIComponent(params.keyword)}`)
    }
    if (params?.status) {
      queryParts.push(`status=${encodeURIComponent(params.status)}`)
    }
    const qs = queryParts.join('&')
    return request<any[]>({ url: `/products${qs ? `?${qs}` : ''}` })
  },
  getProductById: (id: string) => request<any>({ url: `/products/${id}` }),
}

// 3. 会员认证与个人中心接口
export const authApi = {
  sendCode: (email: string, scene = 'auth') =>
    request<{ success: boolean; message: string; code?: string }>({
      url: '/auth/send-code',
      method: 'POST',
      data: { email, scene },
    }),

  registerEmail: (data: {
    email: string
    code: string
    password: string
    nickname?: string
    avatar?: string
    inviteCode?: string
  }) =>
    request<{ success: boolean; message: string; accessToken: string; user: any; member: any }>({
      url: '/auth/register-email',
      method: 'POST',
      data,
    }),

  loginEmail: (data: { email: string; password: string }) =>
    request<{ success: boolean; message: string; accessToken: string; user: any; member: any }>({
      url: '/auth/login-email',
      method: 'POST',
      data,
    }),

  loginEmailCode: (data: { email: string; code: string }) =>
    request<{ success: boolean; message: string; accessToken: string; user: any; member: any }>({
      url: '/auth/login-email-code',
      method: 'POST',
      data,
    }),

  resetPassword: (data: { email: string; code: string; newPassword: string }) =>
    request<{ success: boolean; message: string; accessToken: string; user: any; member: any }>({
      url: '/auth/reset-password',
      method: 'POST',
      data,
    }),

  updateProfile: (data: {
    userId: string
    nickname?: string
    avatar?: string
    password?: string
    oldPassword?: string
  }) =>
    request<{ success: boolean; message: string; user: any; member: any }>({
      url: '/auth/profile',
      method: 'PUT',
      data,
    }),

  getMe: (userId?: string, silent: boolean = true) =>
    request<{ user: any; member: any }>({
      url: `/auth/me${userId ? `?userId=${encodeURIComponent(userId)}` : ''}`,
      silent,
    }),

  wechatSilentLogin: (code: string) =>
    request<{ success: boolean; accessToken: string; isNewUser: boolean; isGuest: boolean; user: any; member: any }>({
      url: '/auth/wechat-silent-login',
      method: 'POST',
      data: { code },
    }),

  wechatBindPhone: (data: { userId: string; phone?: string; code?: string }) =>
    request<{ success: boolean; message: string; user: any; member: any }>({
      url: '/auth/wechat-bind-phone',
      method: 'POST',
      data,
    }),

  // 本地持久化凭据助手
  getToken: () => uni.getStorageSync('auth_token'),
  getUser: () => uni.getStorageSync('auth_user'),
  setSession: (token: string, user: any) => {
    uni.setStorageSync('auth_token', token)
    uni.setStorageSync('auth_user', user)
  },
  clearSession: () => {
    uni.removeStorageSync('auth_token')
    uni.removeStorageSync('auth_user')
    uni.removeStorageSync('auth_wallet')
  },
}

// 4. 会员钱包与储值充值/扣减接口
export const walletApi = {
  getTiers: () => request<any[]>({ url: '/wallet/tiers' }),
  getDiscountTiers: () => request<any[]>({ url: '/wallet/discount-tiers' }),
  getWallet: (userId?: string) => request<any>({ url: `/wallet?userId=${userId || 'USR-ROOT'}` }),
  getTransactions: (userId?: string) =>
    request<any[]>({ url: `/wallet/transactions?userId=${userId || 'USR-ROOT'}` }),
  getCharterOrders: (userId?: string) =>
    request<any[]>({ url: `/wallet/orders${userId ? `?userId=${encodeURIComponent(userId)}` : ''}` }),
  createRecharge: (
    data: {
      tierId?: string
      amount: number
      paymentMethod?: string
      openid?: string
      useRealPay?: boolean
    },
    userId?: string
  ) => request<any>({ url: `/wallet/recharge?userId=${userId || 'USR-ROOT'}`, method: 'POST', data }),
  syncOrderStatus: (orderNo: string) =>
    request<any>({ url: `/wallet/order/${orderNo}/status` }),
  mockPay: (data: { orderNo: string; result?: 'success' | 'failed' }) =>
    request<any>({ url: '/wallet/mock-pay', method: 'POST', data }),
  deduct: (
    data: {
      amount: number
      orderNo?: string
      serviceTitle?: string
      note?: string
    },
    userId?: string
  ) => request<any>({ url: `/wallet/deduct?userId=${userId || 'USR-ROOT'}`, method: 'POST', data }),

  // 邀请机制与会员专属绑定
  getInviteProfile: (userId?: string) =>
    request<{
      userId: string
      userName: string
      vipCardNo: string
      tierName: string
      myInviteCode: string
      inviteCount: number
      hasBound: boolean
      inviter: {
        userId?: string
        name: string
        tierName?: string
        inviteCode: string
        invitedAt?: string
      } | null
    }>({ url: `/wallet/invite/profile?userId=${userId || 'USR-ROOT'}` }),

  verifyInviteCode: (code: string) =>
    request<{
      valid: boolean
      inviteCode?: string
      inviterId?: string
      inviterName?: string
      tierName?: string
      vipCardNo?: string
      message?: string
    }>({ url: `/wallet/invite/verify?code=${encodeURIComponent(code)}` }),

  bindInviteCode: (data: { inviteCode: string; userId?: string }) =>
    request<{
      success: boolean
      message: string
      inviter: {
        name: string
        tierName?: string
        inviteCode: string
        invitedAt?: string
      }
    }>({ url: `/wallet/invite/bind?userId=${data.userId || 'USR-ROOT'}`, method: 'POST', data }),
}

// 5. 真实文件与图片上传接口 (支持头像与业务图片直传)
export const uploadApi = {
  uploadImage: (filePath: string, folder = 'avatars'): Promise<{ url: string; key?: string }> => {
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: `${BASE_URL}/upload/image?folder=${folder}`,
        filePath,
        name: 'file',
        header: {
          ...(uni.getStorageSync('auth_token')
            ? { Authorization: `Bearer ${uni.getStorageSync('auth_token')}` }
            : {}),
        },
        success: (uploadRes: any) => {
          try {
            const res = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data
            if (res && res.code === 200 && res.data?.url) {
              resolve(res.data)
            } else if (res && res.url) {
              resolve(res)
            } else {
              const msg = res?.message || '图片上传失败'
              uni.showToast({ title: Array.isArray(msg) ? msg[0] : String(msg), icon: 'none' })
              reject(res)
            }
          } catch (e) {
            uni.showToast({ title: '解析上传响应失败', icon: 'none' })
            reject(e)
          }
        },
        fail: (err) => {
          uni.showToast({ title: '图片上传失败，请检查网络', icon: 'none' })
          reject(err)
        },
      })
    })
  },
}

// 6. 系统与会员消息通知接口
export const messagesApi = {
  getMessages: (userId?: string) =>
    request<any[]>({ url: `/messages?userId=${userId || 'USR-ROOT'}` }),
  markAsRead: (id: string) =>
    request<{ success: boolean }>({ url: `/messages/${id}/read`, method: 'PATCH' }),
  markAllAsRead: (userId?: string) =>
    request<{ success: boolean; updatedCount: number }>({
      url: `/messages/mark-all-read?userId=${userId || 'USR-ROOT'}`,
      method: 'POST',
    }),
}
