<template>
  <view
    class="zen-page-container"
    :class="[
      `bg-${bgPreset}`,
      {
        'has-tabbar': isTabBarPage,
      }
    ]"
    :style="{
      backgroundColor: resolvedBgColor,
      paddingBottom: resolvedPaddingBottom,
    }"
  >
    <!-- 1. 全局通用自定义导航栏 -->
    <zen-navbar
      v-if="navbar"
      :title="title"
      :sub-title="subTitle"
      :theme="navTheme"
      :show-back="showBack"
      :back-text="backText"
      :show-home="showHome"
      :fixed="navFixed"
      :placeholder="navPlaceholder"
      :border="navBorder"
      :bg-color="navBgColor"
      @back="onBack"
    >
      <template #left v-if="$slots.navLeft">
        <slot name="navLeft"></slot>
      </template>
      <template #default v-if="$slots.navTitle">
        <slot name="navTitle"></slot>
      </template>
      <template #right v-if="$slots.navRight">
        <slot name="navRight"></slot>
      </template>
    </zen-navbar>

    <!-- 2. 全局通用加载中骨架/蒙层 -->
    <view class="zen-page-loading" v-if="loading && !skeletonType">
      <view class="loading-spinner"></view>
      <text class="loading-text">{{ loadingText || '正在为您准备尊贵服务...' }}</text>
    </view>

    <!-- 3. 页面主内容区域 (支持自适应全屏滚动或弹性容器) -->
    <scroll-view
      v-else-if="scroll"
      scroll-y
      class="zen-page-scroll"
      :enable-back-to-top="true"
      :refresher-enabled="refresherEnabled"
      :refresher-triggered="refresherTriggered"
      @refresherrefresh="onRefresh"
      @scrolltolower="onReachBottom"
    >
      <view class="skeleton-holder" v-if="loading && skeletonType">
        <zen-skeleton :type="skeletonType" :count="skeletonCount" />
      </view>
      <slot v-else></slot>
      <!-- 底部安全区垫高 (全面屏 Home Indicator 避让) -->
      <view class="safe-area-bottom-spacer" :style="{ height: safeBottomHeight + 'px' }"></view>
    </scroll-view>

    <!-- 非滚动模式 (用于富交互、全屏固定布局等) -->
    <view class="zen-page-body" v-else>
      <view class="skeleton-holder" v-if="loading && skeletonType">
        <zen-skeleton :type="skeletonType" :count="skeletonCount" />
      </view>
      <slot v-else></slot>
      <!-- 底部安全区垫高 -->
      <view class="safe-area-bottom-spacer" :style="{ height: safeBottomHeight + 'px' }"></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ZenNavbar from './ZenNavbar.vue'
import ZenSkeleton from './ZenSkeleton.vue'

function getSystemMetrics() {
  let statusBarHeight = 20
  let navBarHeight = 44
  let menuButtonWidth = 0
  let menuRightPadding = 0
  let safeAreaBottom = 0
  let isIos = false

  try {
    const sys = uni.getSystemInfoSync()
    isIos = (sys.platform || '').toLowerCase().includes('ios') || (sys.system || '').toLowerCase().includes('ios')

    if (sys.statusBarHeight && sys.statusBarHeight > 0) {
      statusBarHeight = sys.statusBarHeight
    } else if (isIos) {
      statusBarHeight = 44
    }

    if (sys.safeArea && sys.screenHeight) {
      safeAreaBottom = Math.max(0, sys.screenHeight - sys.safeArea.bottom)
    } else if (isIos) {
      safeAreaBottom = 34
    }

    // #ifdef MP-WEIXIN
    const menu = uni.getMenuButtonBoundingClientRect()
    if (menu && menu.top && menu.height) {
      const topGap = Math.max(4, menu.top - statusBarHeight)
      navBarHeight = topGap * 2 + menu.height
      menuButtonWidth = menu.width || 87
      menuRightPadding = Math.max(12, (sys.windowWidth || 375) - menu.right) + menuButtonWidth
    }
    // #endif

    // #ifdef H5
    statusBarHeight = 0
    navBarHeight = 44
    menuRightPadding = 0
    // #endif
  } catch (e) {
    console.warn('[SystemMetrics] 获取设备环境异常:', e)
  }

  return {
    statusBarHeight,
    navBarHeight,
    navTotalHeight: statusBarHeight + navBarHeight,
    menuButtonWidth,
    menuRightPadding,
    safeAreaBottom,
    isIos,
  }
}

interface Props {
  // 导航栏配置
  navbar?: boolean
  title?: string
  subTitle?: string
  navTheme?: 'light' | 'dark' | 'transparent'
  showBack?: boolean | 'auto'
  backText?: string
  showHome?: boolean
  navFixed?: boolean
  navPlaceholder?: boolean
  navBorder?: boolean
  navBgColor?: string

  // 页面布局与安全区
  scroll?: boolean
  safeAreaBottom?: boolean
  isTabBarPage?: boolean
  bgPreset?: 'default' | 'white' | 'dark' | 'transparent'
  bgColor?: string

  // 加载态与骨架屏
  loading?: boolean
  loadingText?: string
  skeletonType?: 'banner' | 'trip-card' | 'product-card' | 'profile' | 'list'
  skeletonCount?: number
  refresherEnabled?: boolean
  refresherTriggered?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  navbar: true,
  title: '',
  subTitle: '',
  navTheme: 'light',
  showBack: 'auto',
  backText: '',
  showHome: false,
  navFixed: true,
  navPlaceholder: true,
  navBorder: false,
  navBgColor: '',

  scroll: true,
  safeAreaBottom: true,
  isTabBarPage: false,
  bgPreset: 'default',
  bgColor: '',

  loading: false,
  loadingText: '正在调取尊享档案...',
  skeletonType: undefined,
  skeletonCount: 2,
  refresherEnabled: false,
  refresherTriggered: false,
})

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'refresh'): void
  (e: 'reachBottom'): void
}>()

const metrics = getSystemMetrics()

// 计算背景色
const resolvedBgColor = computed(() => {
  if (props.bgColor) return props.bgColor
  if (props.bgPreset === 'white') return '#FFFFFF'
  if (props.bgPreset === 'dark') return '#111111'
  if (props.bgPreset === 'transparent') return 'transparent'
  return '#F8F8F7' // 高奢日式素净灰白
})

// 底部安全区避让高度 (针对 iPhone 底部小黑条手势区)
const safeBottomHeight = computed(() => {
  if (!props.safeAreaBottom) return 0
  return metrics.safeAreaBottom > 0 ? metrics.safeAreaBottom : 12
})

// 底部 padding
const resolvedPaddingBottom = computed(() => {
  if (props.isTabBarPage) return '0px'
  return '0px'
})

const onBack = () => {
  emit('back')
}

const onRefresh = () => {
  emit('refresh')
}

const onReachBottom = () => {
  emit('reachBottom')
}
</script>

<style scoped>
.zen-page-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
  position: relative;
}

/* 滚动区域填满剩余视口 */
.zen-page-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
}

.zen-page-body {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.skeleton-holder {
  width: 100%;
  box-sizing: border-box;
}

/* 底部全面屏安全区占位 */
.safe-area-bottom-spacer {
  width: 100%;
  pointer-events: none;
}

/* 全局黑金极简加载态 */
.zen-page-loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(248, 248, 247, 0.96);
  backdrop-filter: blur(8px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  z-index: 999;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 2px solid rgba(17, 17, 17, 0.1);
  border-top-color: #111111;
  border-radius: 50%;
  animation: zen-spin 0.8s linear infinite;
}

.loading-text {
  font-size: 13px;
  color: #666666;
  letter-spacing: 0.5px;
}

@keyframes zen-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
