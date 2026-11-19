<template>
  <view class="zen-bottom-bar-wrap">
    <view class="zen-bottom-bar">
      <!-- 1. 首页 -->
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

      <!-- 2. 行程 -->
      <view
        class="tab-item"
        :class="{ active: current === 'trips' }"
        @tap="switchTab('trips')"
      >
        <view class="tab-icon">
          <image
            class="tab-icon-img"
            :src="current === 'trips' ? iconTripActive : iconTrip"
            mode="aspectFit"
          />
        </view>
        <text class="tab-label">行程</text>
      </view>

      <!-- 3. 消息 -->
      <view
        class="tab-item"
        :class="{ active: current === 'messages' }"
        @tap="switchTab('messages')"
      >
        <view class="tab-icon">
          <image
            class="tab-icon-img"
            :src="current === 'messages' ? iconMessageActive : iconMessage"
            mode="aspectFit"
          />
        </view>
        <text class="tab-label">消息</text>
      </view>

      <!-- 4. 我的 -->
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
export type TabName = 'home' | 'trips' | 'messages' | 'profile'

const props = defineProps<{
  current: TabName
}>()

// 优雅极简矢量图标 (本地高清单色矢量图，微信小程序与 H5 原生渲染稳定支持)
const iconHome = '/static/icons/tab-home.png'
const iconHomeActive = '/static/icons/tab-home-active.png'
const iconTrip = '/static/icons/tab-trip.png'
const iconTripActive = '/static/icons/tab-trip-active.png'
const iconMessage = '/static/icons/tab-message.png'
const iconMessageActive = '/static/icons/tab-message-active.png'
const iconUser = '/static/icons/tab-user.png'
const iconUserActive = '/static/icons/tab-user-active.png'

const switchTab = (tab: TabName) => {
  if (tab === props.current) return
  const pathMap: Record<TabName, string> = {
    home: '/pages/index/index',
    trips: '/pages/trips/index',
    messages: '/pages/messages/index',
    profile: '/pages/profile/index',
  }
  uni.switchTab({ url: pathMap[tab] })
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
  box-sizing: content-box;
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
