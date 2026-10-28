<template>
  <view class="zen-bottom-bar-wrap">
    <view class="zen-bottom-bar">
      <!-- 首页 -->
      <view
        class="tab-item"
        :class="{ active: current === 'home' }"
        @tap="switchTab('home')"
      >
        <view class="tab-icon">
          <image
            class="tab-icon-img"
            :src="current === 'home' ? iconHomeActive : iconHome"
            mode="aspectFit"
          />
        </view>
        <text class="tab-label">首页</text>
      </view>

      <!-- 我的 -->
      <view
        class="tab-item"
        :class="{ active: current === 'profile' }"
        @tap="switchTab('profile')"
      >
        <view class="tab-icon">
          <image
            class="tab-icon-img"
            :src="current === 'profile' ? iconUserActive : iconUser"
            mode="aspectFit"
          />
        </view>
        <text class="tab-label">我的</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
const props = defineProps<{
  current: 'home' | 'profile'
}>()

// 优雅极简矢量图标 (SVG Data URI，零依赖本地图片文件，原生微信小程序完美支持)
const iconHome =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888888' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/%3E%3Cpolyline points='9 22 9 12 15 12 15 22'/%3E%3C/svg%3E"

const iconHomeActive =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23111111' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/%3E%3Cpolyline points='9 22 9 12 15 12 15 22'/%3E%3C/svg%3E"

const iconUser =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888888' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E"

const iconUserActive =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23111111' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E"

const switchTab = (tab: 'home' | 'profile') => {
  if (tab === props.current) return
  if (tab === 'home') {
    uni.reLaunch({ url: '/pages/index/index' })
  } else {
    uni.reLaunch({ url: '/pages/profile/index' })
  }
}
</script>

<style scoped>
.zen-bottom-bar-wrap {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(12px);
  border-top: 1px solid #EBEBEA;
  z-index: 999;
}

.zen-bottom-bar {
  display: flex;
  height: 52px;
  align-items: center;
  justify-content: space-around;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 2px;
  cursor: pointer;
}

.tab-icon {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-icon-img {
  width: 22px;
  height: 22px;
}

.tab-label {
  font-size: 11px;
  font-weight: 500;
  color: #888888;
  letter-spacing: 0.5px;
}

.tab-item.active .tab-label {
  color: #111111;
  font-weight: 700;
}
</style>
