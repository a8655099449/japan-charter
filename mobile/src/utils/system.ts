/**
 * 雅行日本 · 多端设备环境与安全区精准适配中枢 (Zen Device Adaptor)
 * 支持微信小程序 (MP-WEIXIN)、H5、iOS/Android 全面屏、灵动岛与折叠屏
 */

export interface SystemMetrics {
  statusBarHeight: number
  navBarHeight: number
  navTotalHeight: number
  menuButtonWidth: number
  menuRightPadding: number
  safeAreaBottom: number
  platform: 'mp-weixin' | 'h5' | 'app' | 'other'
  isIos: boolean
}

let cachedMetrics: SystemMetrics | null = null

export function getSystemMetrics(): SystemMetrics {
  if (cachedMetrics) return cachedMetrics

  let statusBarHeight = 20
  let navBarHeight = 44
  let menuButtonWidth = 0
  let menuRightPadding = 0
  let safeAreaBottom = 0
  let isIos = false
  let platform: SystemMetrics['platform'] = 'other'

  // #ifdef MP-WEIXIN
  platform = 'mp-weixin'
  // #endif

  // #ifdef H5
  platform = 'h5'
  // #endif

  try {
    const sys = uni.getSystemInfoSync()
    isIos = (sys.platform || '').toLowerCase().includes('ios') || (sys.system || '').toLowerCase().includes('ios')
    
    if (sys.statusBarHeight && sys.statusBarHeight > 0) {
      statusBarHeight = sys.statusBarHeight
    } else if (isIos) {
      statusBarHeight = 44
    }

    // 底部安全区 (Home Indicator 小黑条)
    if (sys.safeArea && sys.screenHeight) {
      safeAreaBottom = Math.max(0, sys.screenHeight - sys.safeArea.bottom)
    } else if (isIos) {
      safeAreaBottom = 34
    }

    // 微信小程序原生右上角胶囊像素级避让
    // #ifdef MP-WEIXIN
    const menu = uni.getMenuButtonBoundingClientRect()
    if (menu && menu.top && menu.height) {
      const topGap = Math.max(4, menu.top - statusBarHeight)
      navBarHeight = topGap * 2 + menu.height
      menuButtonWidth = menu.width || 87
      menuRightPadding = Math.max(12, (sys.windowWidth || 375) - menu.right) + menuButtonWidth
    }
    // #endif

    // H5 端没有原生右上角胶囊，固定 44px
    // #ifdef H5
    statusBarHeight = 0
    navBarHeight = 44
    menuRightPadding = 0
    // #endif
  } catch (e) {
    console.warn('[SystemMetrics] 获取设备环境异常，使用高保真默认值:', e)
  }

  const metrics: SystemMetrics = {
    statusBarHeight,
    navBarHeight,
    navTotalHeight: statusBarHeight + navBarHeight,
    menuButtonWidth,
    menuRightPadding,
    safeAreaBottom,
    platform,
    isIos,
  }

  cachedMetrics = metrics
  return metrics
}
