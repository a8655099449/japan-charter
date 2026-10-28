<template>
  <view class="zen-concierge-page">
    <scroll-view scroll-y class="concierge-scroll">
      <view class="concierge-content">
        <!-- 1. 管家身份主卡片 -->
        <view class="concierge-main-card">
          <view class="status-indicator-badge">
            <view class="pulse-dot"></view>
            <text class="status-label">管家实时在线响应</text>
          </view>

          <text class="concierge-name">{{ config.conciergeName || '专属在日旅行管家' }}</text>
          <text class="concierge-hours">{{ config.conciergeHours || '全天候 24小时专属管家响应' }}</text>

          <!-- 管家二维码展示 -->
          <view class="qrcode-wrapper" @tap="previewQrCode">
            <image
              class="qrcode-img"
              :src="config.conciergeQrCode || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80'"
              mode="aspectFit"
            />
            <text class="qrcode-tip">点击查看大图或长按保存二维码</text>
          </view>
        </view>

        <!-- 2. 快捷联系方式金刚区 -->
        <view class="contact-actions-grid">
          <!-- 微信一键复制 -->
          <view class="action-card" @tap="copyWechat">
            <view class="action-icon-box">
              <image class="action-linear-icon" :src="linearWechat" mode="aspectFit" />
            </view>
            <view class="action-meta">
              <text class="action-k">管家微信号</text>
              <text class="action-v">{{ config.conciergeWechat || 'japan_vip_charter' }}</text>
            </view>
            <view class="action-btn">
              <text class="action-btn-text">复制</text>
            </view>
          </view>

          <!-- 紧急电话直拨 -->
          <view class="action-card" @tap="makeCall">
            <view class="action-icon-box">
              <image class="action-linear-icon" :src="linearPhone" mode="aspectFit" />
            </view>
            <view class="action-meta">
              <text class="action-k">24小时紧急电话</text>
              <text class="action-v">{{ config.conciergePhone || '+81 80-8888-6666' }}</text>
            </view>
            <view class="action-btn">
              <text class="action-btn-text">拨打</text>
            </view>
          </view>
        </view>

        <!-- 3. 管家服务承诺与范围 -->
        <view class="service-scope-card">
          <text class="scope-title">专属管家服务范畴</text>
          <view class="scope-list">
            <view class="scope-item">
              <text class="scope-dot">01</text>
              <view class="scope-text">
                <text class="scope-h">个性化路线自由定制</text>
                <text class="scope-p">根据您的家庭成员、出行偏好实时调整行程停靠点，灵活避开旅游大巴高峰人流。</text>
              </view>
            </view>

            <view class="scope-item">
              <text class="scope-dot">02</text>
              <view class="scope-text">
                <text class="scope-h">稀缺米其林与日归温泉协约</text>
                <text class="scope-p">凭借在日深耕渠道，协助黑金会员预约难以预订的高端料亭、怀石料理及私汤温泉。</text>
              </view>
            </view>

            <view class="scope-item">
              <text class="scope-dot">03</text>
              <view class="scope-text">
                <text class="scope-h">行前准备与在地支持</text>
                <text class="scope-p">行前天气预警、着装指南、日本在地消费指引及中日双语紧急语言协调。</text>
              </view>
            </view>

            <view class="scope-item">
              <text class="scope-dot">04</text>
              <view class="scope-text">
                <text class="scope-h">航班延误与紧急用车调度</text>
                <text class="scope-p">实时对接机场航班运行状态，突发行程变更享 30 分钟内紧急车次调度响应保障。</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { marketingApi } from '../../utils/api'

const config = ref<any>({})

onMounted(async () => {
  try {
    const res = await marketingApi.getConfig()
    if (res) config.value = res
  } catch (error) {
    console.error('加载管家信息失败:', error)
  }
})

const copyWechat = () => {
  const wechat = config.value.conciergeWechat || 'japan_vip_charter'
  uni.setClipboardData({
    data: wechat,
    success: () => {
      uni.showToast({ title: '微信号已复制', icon: 'success' })
    },
  })
}

const makeCall = () => {
  const phone = config.value.conciergePhone || '+818088886666'
  uni.makePhoneCall({
    phoneNumber: phone.replace(/[^0-9+]/g, ''),
  })
}

const previewQrCode = () => {
  const qr = config.value.conciergeQrCode
  if (qr) {
    uni.previewImage({
      urls: [qr],
      current: qr,
    })
  }
}

// 统一黑金/单色高级线性矢量图标 (规范：严禁操作系统彩色 Emoji)
const linearWechat =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/%3E%3Cpath d='M8 10h.01'/%3E%3Cpath d='M12 10h.01'/%3E%3Cpath d='M16 10h.01'/%3E%3C/svg%3E"

const linearPhone =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23111111' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'/%3E%3C/svg%3E"
</script>

<style scoped>
.zen-concierge-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #F8F8F7;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.concierge-scroll {
  flex: 1;
  height: 0;
}

.concierge-content {
  padding: 16px 16px 40px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 1. 管家身份卡片 */
.concierge-main-card {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 14px;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
}

.status-indicator-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  padding: 3px 10px;
  border-radius: 20px;
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10B981;
}

.status-label {
  font-size: 11px;
  color: #333333;
  font-weight: 500;
}

.concierge-name {
  font-size: 18px;
  font-weight: 700;
  color: #111111;
  margin-top: 4px;
}

.concierge-hours {
  font-size: 12px;
  color: #888888;
}

.qrcode-wrapper {
  margin-top: 12px;
  padding: 16px;
  background: #FAFAFA;
  border: 1px solid #EBEBEA;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.qrcode-img {
  width: 160px;
  height: 160px;
  border-radius: 8px;
  background: #FFFFFF;
}

.qrcode-tip {
  font-size: 10px;
  color: #888888;
}

/* 2. 快捷联系 */
.contact-actions-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.action-card {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.action-icon-box {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #F8F8F7;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-linear-icon {
  width: 18px;
  height: 18px;
}

.action-meta {
  flex: 1;
  margin-left: 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.action-k {
  font-size: 10px;
  color: #888888;
}

.action-v {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.action-btn {
  padding: 6px 14px;
  background: #111111;
  border-radius: 4px;
}

.action-btn-text {
  font-size: 11px;
  font-weight: 600;
  color: #FFFFFF;
}

/* 3. 服务范畴 */
.service-scope-card {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.scope-title {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
  border-left: 3px solid #111111;
  padding-left: 8px;
}

.scope-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.scope-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.scope-dot {
  font-size: 11px;
  font-weight: 700;
  color: #888888;
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  width: 22px;
  height: 22px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.scope-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.scope-h {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.scope-p {
  font-size: 11px;
  color: #666666;
  line-height: 1.45;
}
</style>
