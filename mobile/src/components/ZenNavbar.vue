<template>
  <view class="zen-navbar-wrapper">
    <!-- 固定在顶部的导航栏本体 -->
    <view
      class="zen-navbar"
      :class="[
        `theme-${theme}`,
        {
          'is-fixed': fixed,
          'has-border': border,
        }
      ]"
      :style="{
        backgroundColor: resolvedBgColor,
      }"
    >
      <!-- 状态栏占位 -->
      <view
        class="status-bar-spacer"
        :style="{ height: metrics.statusBarHeight + 'px' }"
      ></view>

      <!-- 导航内容栏 -->
      <view
        class="nav-content-bar"
        :style="{
          height: metrics.navBarHeight + 'px',
          paddingRight: metrics.menuRightPadding > 0 ? (metrics.menuRightPadding + 8) + 'px' : '16px',
        }"
      >
        <!-- 左侧操作区 (返回 / 回首页) -->
        <view class="nav-left" @tap="handleBack" v-if="shouldShowBack || $slots.left">
          <slot name="left">
            <view class="back-btn-box" :class="{ 'dark-pill': theme === 'transparent' }">
              <text class="back-arrow">‹</text>
              <text class="back-text" v-if="backText">{{ backText }}</text>
            </view>
          </slot>
        </view>

        <!-- 回首页备选按钮 (当作为深层分享页面打开且无返回层级时) -->
        <view class="nav-left" @tap="handleGoHome" v-else-if="showHome">
          <view class="home-btn-box">
            <image class="home-icon" src="/static/icons/shield.png" mode="aspectFit" />
            <text class="home-text">首页</text>
          </view>
        </view>

        <!-- 占位避免标题偏离居中 -->
        <view class="nav-left-placeholder" v-else></view>

        <!-- 中间标题区 -->
        <view class="nav-center">
          <slot>
            <text class="nav-title" :class="{ 'light-text': theme === 'dark' || theme === 'transparent' }">
              {{ title }}
            </text>
            <text class="nav-subtitle" v-if="subTitle">{{ subTitle }}</text>
          </slot>
        </view>

        <!-- 右侧自定义插槽 (自动避让微信小程序胶囊) -->
        <view class="nav-right" v-if="$slots.right">
          <slot name="right"></slot>
        </view>
      </view>
    </view>

    <!-- 占位垫高块 (当 fixed=true 且 placeholder=true 时，防止页面内容被遮挡) -->
    <view
      class="navbar-placeholder"
      v-if="fixed && placeholder && theme !== 'transparent'"
      :style="{ height: metrics.navTotalHeight + 'px' }"
    ></view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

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
  title?: string
  subTitle?: string
  theme?: 'light' | 'dark' | 'transparent'
  showBack?: boolean | 'auto'
  backText?: string
  showHome?: boolean
  fixed?: boolean
  placeholder?: boolean
  border?: boolean
  bgColor?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  subTitle: '',
  theme: 'light',
  showBack: 'auto',
  backText: '',
  showHome: false,
  fixed: true,
  placeholder: true,
  border: false,
  bgColor: '',
})

const emit = defineEmits<{
  (e: 'back'): void
}>()

const metrics = getSystemMetrics()

// 智能判定是否展示返回键
const shouldShowBack = computed(() => {
  if (typeof props.showBack === 'boolean') {
    return props.showBack
  }
  // 'auto' 模式：如果有页面栈层级 > 1 则自动展示返回键
  try {
    const pages = getCurrentPages()
    return Array.isArray(pages) && pages.length > 1
  } catch (e) {
    return false
  }
})

// 解析背景色
const resolvedBgColor = computed(() => {
  if (props.bgColor) return props.bgColor
  if (props.theme === 'dark') return '#111111'
  if (props.theme === 'transparent') return 'transparent'
  return '#FFFFFF'
})

// 处理返回事件
const handleBack = () => {
  emit('back')
  try {
    const pages = getCurrentPages()
    if (pages && pages.length > 1) {
      uni.navigateBack()
    } else {
      uni.switchTab({ url: '/pages/index/index' })
    }
  } catch (e) {
    uni.switchTab({ url: '/pages/index/index' })
  }
}

// 返回首页
const handleGoHome = () => {
  uni.switchTab({ url: '/pages/index/index' })
}
</script>

<style scoped>
.zen-navbar-wrapper {
  width: 100%;
}

.zen-navbar {
  width: 100%;
  box-sizing: border-box;
  transition: background-color 0.2s ease;
}

.zen-navbar.is-fixed {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 990;
}

.zen-navbar.has-border {
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.status-bar-spacer {
  width: 100%;
}

.nav-content-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  width: 100%;
  box-sizing: border-box;
  padding-left: 12px;
}

/* 左侧返回区域 */
.nav-left {
  display: flex;
  align-items: center;
  z-index: 10;
  min-width: 44px;
  height: 100%;
  cursor: pointer;
}

.nav-left-placeholder {
  min-width: 44px;
}

.back-btn-box {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 8px;
  border-radius: 16px;
  transition: all 0.2s ease;
}

.back-btn-box:active {
  opacity: 0.6;
}

.back-btn-box.dark-pill {
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(8px);
}

.back-arrow {
  font-size: 26px;
  line-height: 1;
  font-weight: 300;
  color: #111111;
  margin-top: -3px;
}

.theme-dark .back-arrow,
.theme-transparent .back-arrow {
  color: #FFFFFF;
}

.back-text {
  font-size: 13px;
  color: #111111;
  margin-left: 4px;
}

.theme-dark .back-text,
.theme-transparent .back-text {
  color: #FFFFFF;
}

/* 回首页轻量按钮 */
.home-btn-box {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 8px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.04);
}

.home-icon {
  width: 14px;
  height: 14px;
}

.home-text {
  font-size: 12px;
  color: #333333;
}

/* 中间标题 */
.nav-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  overflow: hidden;
  padding: 0 4px;
}

.nav-title {
  font-size: 16px;
  font-weight: 700;
  color: #111111;
  letter-spacing: 0.3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.nav-title.light-text {
  color: #FFFFFF;
}

.nav-subtitle {
  font-size: 10px;
  color: #8E8E93;
  margin-top: 1px;
}

/* 右侧自定义区 */
.nav-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  z-index: 10;
}

/* 占位垫高块 */
.navbar-placeholder {
  width: 100%;
  pointer-events: none;
}
</style>
