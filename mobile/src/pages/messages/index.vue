<template>
  <view class="zen-messages-page">
    <!-- 极简轻量工具栏：左侧通知计数，右侧全部已读 (原冗余大标题及管家卡片已按要求隐藏) -->
    <view class="msg-sub-bar">
      <view class="count-tag-box">
        <text class="count-label">全部通知</text>
        <text class="unread-count-pill" v-if="unreadCount > 0">{{ unreadCount }} 未读</text>
      </view>
      <view class="mark-all-btn" @tap="handleMarkAllRead" v-if="messageList.length > 0">
        <text class="mark-all-text">全部已读</text>
      </view>
    </view>

    <scroll-view scroll-y class="msg-scroll">
      <!-- 骨架屏加载中 -->
      <view class="skeleton-wrap" v-if="loading">
        <zen-skeleton type="list" :count="4" />
      </view>

      <!-- 消息列表 (接入真实后端接口) -->
      <view class="msg-list" v-else-if="messageList.length > 0">
        <view
          v-for="msg in messageList"
          :key="msg.id"
          class="msg-card"
          :class="{ unread: !msg.isRead }"
          @tap="handleMessageTap(msg)"
        >
          <!-- 单色线性矢量图标容器 (Zero Emoji 规范) -->
          <view class="msg-icon-box" :class="msg.type">
            <image class="msg-icon-img" :src="getMsgIcon(msg.type)" mode="aspectFit" />
            <view class="unread-badge" v-if="!msg.isRead"></view>
          </view>

          <!-- 消息体 -->
          <view class="msg-body">
            <view class="msg-top-row">
              <view class="title-with-tag">
                <text class="msg-title">{{ msg.title }}</text>
                <text class="msg-type-pill" :class="msg.type">{{ getMsgTag(msg.type) }}</text>
              </view>
              <text class="msg-time">{{ formatTime(msg.createdAt) }}</text>
            </view>

            <text class="msg-summary">{{ msg.content }}</text>

            <!-- 附加订单/金额信息条 -->
            <view class="msg-meta-row" v-if="msg.orderNo || msg.amount">
              <text class="meta-item" v-if="msg.orderNo">订单号: {{ msg.orderNo }}</text>
              <text class="meta-item highlight" v-if="msg.amount">金额: ¥{{ Number(msg.amount).toLocaleString() }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <view class="empty-icon-box">
          <image class="empty-icon" src="/static/icons/shield.png" mode="aspectFit" />
        </view>
        <text class="empty-title">暂无服务通知</text>
        <text class="empty-desc">您的包车出单、充值到账、退款及会籍变动通知将在此实时同步</text>
      </view>

      <!-- 底部保障注脚 -->
      <view class="msg-footer">
        <image class="footer-shield" src="/static/icons/shield.png" mode="aspectFit" />
        <text class="footer-text">日本国土交通省正规绿牌资质 · 官方系统实时推送</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import { messagesApi, authApi } from '../../utils/api'
import ZenSkeleton from '../../components/ZenSkeleton.vue'

interface MessageItem {
  id: string
  userId: string
  type: 'register' | 'recharge' | 'refund' | 'order'
  title: string
  content: string
  amount?: number
  orderNo?: string
  isRead: boolean
  createdAt: string
}

const loading = ref<boolean>(true)
const messageList = ref<MessageItem[]>([])

const unreadCount = computed(() => {
  return messageList.value.filter((m) => !m.isRead).length
})

const getMsgIcon = (type: string) => {
  switch (type) {
    case 'register':
      return '/static/icons/crown.png'
    case 'recharge':
      return '/static/icons/wallet.png'
    case 'refund':
      return '/static/icons/shield.png'
    case 'order':
      return '/static/icons/car.png'
    default:
      return '/static/icons/shield.png'
  }
}

const getMsgTag = (type: string) => {
  switch (type) {
    case 'register':
      return '注册成功'
    case 'recharge':
      return '充值成功'
    case 'refund':
      return '退款成功'
    case 'order':
      return '下单成功'
    default:
      return '系统通知'
  }
}

const formatTime = (timeStr: string) => {
  if (!timeStr) return ''
  // 简写时间
  return timeStr.replace(/^\d{4}-/, '')
}

const getCurrentUserId = () => {
  const user = authApi.getUser()
  return user?.id || user?.username || 'USR-ROOT'
}

const updateTabBarBadge = () => {
  const count = unreadCount.value
  try {
    if (count > 0) {
      uni.setTabBarBadge({
        index: 2,
        text: count > 99 ? '99+' : String(count),
      })
    } else {
      uni.removeTabBarBadge({ index: 2 })
    }
  } catch (e) {}
}

// 从真实服务端接口拉取消息列表
const loadMessages = async () => {
  loading.value = true
  try {
    const uid = getCurrentUserId()
    const res = await messagesApi.getMessages(uid)
    if (Array.isArray(res)) {
      messageList.value = res
      updateTabBarBadge()
    }
  } catch (err) {
    console.error('获取消息列表失败:', err)
  } finally {
    loading.value = false
  }
}

// 点击单条消息标为已读
const handleMessageTap = async (msg: MessageItem) => {
  if (!msg.isRead) {
    msg.isRead = true
    updateTabBarBadge()
    try {
      await messagesApi.markAsRead(msg.id)
    } catch (e) {}
  }

  // 弹窗展示完整通知详情或快捷跳转
  let confirmText = '我知道了'
  if (msg.type === 'order') confirmText = '查看行程'
  if (msg.type === 'recharge') confirmText = '查看钱包'

  uni.showModal({
    title: msg.title,
    content: msg.content,
    showCancel: msg.type === 'order' || msg.type === 'recharge',
    cancelText: '关闭',
    confirmText,
    confirmColor: '#111111',
    success: (res) => {
      if (res.confirm) {
        if (msg.type === 'order') {
          uni.switchTab({ url: '/pages/trips/index' })
        } else if (msg.type === 'recharge') {
          uni.navigateTo({ url: '/pages/records/index' })
        }
      }
    },
  })
}

// 全部标为已读
const handleMarkAllRead = async () => {
  if (unreadCount.value === 0) return
  messageList.value.forEach((m) => {
    m.isRead = true
  })
  updateTabBarBadge()
  try {
    const uid = getCurrentUserId()
    await messagesApi.markAllAsRead(uid)
    uni.showToast({ title: '已全部标为已读', icon: 'none' })
  } catch (e) {}
}

onMounted(() => {
  loadMessages()
})

onShow(() => {
  loadMessages()
})

onPullDownRefresh(async () => {
  await loadMessages()
  uni.stopPullDownRefresh()
})
</script>

<style scoped>
.zen-messages-page {
  height: 100vh;
  background-color: #F8F8F7;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

/* 顶部轻量工具行 (隐藏原大标题后，提供极简状态) */
.msg-sub-bar {
  background: #FFFFFF;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #ECECEC;
}

.count-tag-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.count-label {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.unread-count-pill {
  font-size: 10px;
  background: #111111;
  color: #FFFFFF;
  padding: 1px 7px;
  border-radius: 10px;
  font-weight: 600;
}

.mark-all-btn {
  padding: 4px 10px;
  border-radius: 12px;
  background: #F4F4F3;
  cursor: pointer;
}

.mark-all-text {
  font-size: 11px;
  color: #666666;
  font-weight: 600;
}

/* 滚动区域 */
.msg-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  padding: 14px 16px;
  box-sizing: border-box;
}

.skeleton-wrap {
  width: 100%;
  padding: 4px 0 20px;
  box-sizing: border-box;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  gap: 12px;
}

.loading-spinner {
  width: 26px;
  height: 26px;
  border: 2px solid #E0E0DE;
  border-top-color: #111111;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 12px;
  color: #888888;
}

/* 消息列表 */
.msg-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.msg-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 14px;
  border: 1px solid #ECECEC;
  display: flex;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  cursor: pointer;
  transition: all 0.2s ease;
}

.msg-card.unread {
  border-left: 3.5px solid #111111;
}

.msg-icon-box {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: #F4F4F3;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex-shrink: 0;
}

.msg-icon-box.register {
  background: #FEF3C7;
}

.msg-icon-box.recharge {
  background: #ECFDF5;
}

.msg-icon-box.refund {
  background: #EFF6FF;
}

.msg-icon-box.order {
  background: #F4F4F3;
}

.msg-icon-img {
  width: 20px;
  height: 20px;
}

.unread-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 7px;
  height: 7px;
  background: #EF4444;
  border-radius: 50%;
  border: 1px solid #FFFFFF;
}

.msg-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.msg-top-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.title-with-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.msg-title {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.msg-type-pill {
  font-size: 9px;
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 600;
}

.msg-type-pill.register {
  background: #FEF3C7;
  color: #D97706;
}

.msg-type-pill.recharge {
  background: #ECFDF5;
  color: #059669;
}

.msg-type-pill.refund {
  background: #EFF6FF;
  color: #2563EB;
}

.msg-type-pill.order {
  background: #111111;
  color: #FFFFFF;
}

.msg-time {
  font-size: 10px;
  color: #A0A09E;
  flex-shrink: 0;
}

.msg-summary {
  font-size: 12px;
  color: #555555;
  line-height: 1.5;
}

.msg-meta-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
  background: #F8F8F7;
  padding: 4px 8px;
  border-radius: 4px;
}

.meta-item {
  font-size: 10px;
  color: #777777;
}

.meta-item.highlight {
  color: #111111;
  font-weight: 700;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  text-align: center;
}

.empty-icon-box {
  width: 56px;
  height: 56px;
  background: #FFFFFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ECECEC;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  margin-bottom: 14px;
}

.empty-icon {
  width: 28px;
  height: 28px;
  opacity: 0.6;
}

.empty-title {
  font-size: 15px;
  font-weight: 700;
  color: #111111;
  margin-bottom: 4px;
}

.empty-desc {
  font-size: 11px;
  color: #8E8E93;
  line-height: 1.5;
  max-width: 260px;
}

/* 注脚 */
.msg-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 16px 0 calc(24px + env(safe-area-inset-bottom));
}

.footer-shield {
  width: 12px;
  height: 12px;
  opacity: 0.6;
}

.footer-text {
  font-size: 10px;
  color: #A0A09E;
}
</style>
