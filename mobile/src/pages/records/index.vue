<template>
  <view class="zen-records-page">
    <!-- 顶部类型筛选标签 -->
    <view class="filter-tabs-bar">
      <view
        class="filter-tab"
        :class="{ active: currentFilter === 'all' }"
        @tap="currentFilter = 'all'"
      >
        <text class="tab-title">全部记录</text>
      </view>
      <view
        class="filter-tab"
        :class="{ active: currentFilter === 'recharge' }"
        @tap="currentFilter = 'recharge'"
      >
        <text class="tab-title">储值充值</text>
      </view>
      <view
        class="filter-tab"
        :class="{ active: currentFilter === 'consume' }"
        @tap="currentFilter = 'consume'"
      >
        <text class="tab-title">消费抵扣</text>
      </view>
    </view>

    <!-- 列表滚动区域 -->
    <scroll-view scroll-y class="records-scroll" refresher-enabled :refresher-triggered="isRefreshing" @refresherrefresh="onRefresh">
      <view class="records-content">
        <!-- 骨架屏加载态 -->
        <view class="skeleton-wrap" v-if="loading">
          <zen-skeleton type="list" :count="4" />
        </view>

        <view class="transactions-list" v-else-if="filteredTransactions.length > 0">
          <view
            v-for="item in filteredTransactions"
            :key="item.id"
            class="record-card"
          >
            <view class="record-top-row">
              <view class="record-title-box">
                <text class="record-type-pill" :class="item.type">
                  {{ getTypeLabel(item.type) }}
                </text>
                <text class="record-title">{{ item.title || item.note || '账户变动' }}</text>
              </view>
              <view class="record-amount-col">
                <text class="amount-val" :class="item.type">
                  {{ item.type === 'consume' ? '-' : '+' }}¥{{ Number(item.amount).toLocaleString() }}
                </text>
              </view>
            </view>

            <view class="record-bottom-row">
              <view class="record-meta-box">
                <text class="meta-order" v-if="item.orderNo">单号：{{ item.orderNo }}</text>
                <text class="meta-time">{{ formatTime(item.createdAt) }}</text>
              </view>
              <text class="balance-after-text">变动后余额：¥{{ Number(item.balanceAfter || 0).toLocaleString() }}</text>
            </view>
          </view>
        </view>

        <!-- 空状态 -->
        <view class="empty-box" v-else>
          <text class="empty-icon">≡</text>
          <text class="empty-title">暂无交易明细记录</text>
          <text class="empty-sub">您的储值流水和包车抵扣记录将自动汇总于此</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app'
import { walletApi, authApi } from '../../utils/api'
import ZenSkeleton from '../../components/ZenSkeleton.vue'

const transactions = ref<any[]>([])
const currentFilter = ref<'all' | 'recharge' | 'consume'>('all')
const isRefreshing = ref<boolean>(false)
const loading = ref<boolean>(true)

const filteredTransactions = computed(() => {
  if (currentFilter.value === 'all') return transactions.value
  if (currentFilter.value === 'recharge') {
    return transactions.value.filter((t) => t.type === 'recharge' || t.type === 'bonus')
  }
  return transactions.value.filter((t) => t.type === 'consume')
})

const loadTransactions = async () => {
  try {
    const user = authApi.getUser()
    const uid = user?.id || user?.username || 'USR-ROOT'
    const list = await walletApi.getTransactions(uid)
    if (Array.isArray(list)) {
      transactions.value = list
    }
  } catch (error) {
    console.error('加载交易流水失败:', error)
  } finally {
    loading.value = false
  }
}

onLoad((query: any) => {
  if (query?.type && ['recharge', 'consume'].includes(query.type)) {
    currentFilter.value = query.type
  }
})

onMounted(() => {
  loadTransactions()
})

const onRefresh = async () => {
  isRefreshing.value = true
  await loadTransactions()
  isRefreshing.value = false
  uni.stopPullDownRefresh()
}

onPullDownRefresh(async () => {
  await loadTransactions()
  uni.stopPullDownRefresh()
})

const getTypeLabel = (type: string) => {
  switch (type) {
    case 'recharge':
      return '储值充值'
    case 'bonus':
      return '尊享赠金'
    case 'consume':
      return '包车扣费'
    case 'refund':
      return '行程退款'
    default:
      return '账户变动'
  }
}

const formatTime = (iso: string) => {
  if (!iso) return ''
  return iso.replace('T', ' ').slice(0, 19)
}
</script>

<style scoped>
.zen-records-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #F8F8F7;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.filter-tabs-bar {
  display: flex;
  background: #FFFFFF;
  border-bottom: 1px solid #EBEBEA;
  height: 44px;
  align-items: center;
  flex-shrink: 0;
}

.filter-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  cursor: pointer;
  position: relative;
}

.tab-title {
  font-size: 13px;
  color: #666666;
  font-weight: 500;
}

.filter-tab.active .tab-title {
  color: #111111;
  font-weight: 700;
}

.filter-tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 25%;
  right: 25%;
  height: 2px;
  background: #111111;
}

.records-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
}

.records-content {
  padding: 16px 16px calc(60px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
}

.skeleton-wrap {
  width: 100%;
  padding: 4px 0 20px;
  box-sizing: border-box;
}

.transactions-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.record-card {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
}

.record-top-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.record-title-box {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.record-type-pill {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 600;
  flex-shrink: 0;
}

.record-type-pill.recharge,
.record-type-pill.bonus {
  background: #111111;
  color: #FFFFFF;
}

.record-type-pill.consume {
  background: #F3F4F6;
  color: #555555;
  border: 1px solid #E5E7EB;
}

.record-title {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
  line-height: 1.35;
}

.record-amount-col {
  flex-shrink: 0;
}

.amount-val {
  font-size: 15px;
  font-weight: 800;
}

.amount-val.recharge,
.amount-val.bonus {
  color: #111111;
}

.amount-val.consume {
  color: #666666;
}

.record-bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #F8F8F7;
  padding-top: 8px;
}

.record-meta-box {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-order {
  font-size: 10px;
  color: #888888;
}

.meta-time {
  font-size: 10px;
  color: #AAAAAA;
}

.balance-after-text {
  font-size: 11px;
  color: #777777;
}

/* 空状态 */
.empty-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 8px;
  text-align: center;
}

.empty-icon {
  font-size: 32px;
  color: #CCCCCC;
}

.empty-title {
  font-size: 14px;
  font-weight: 700;
  color: #555555;
}

.empty-sub {
  font-size: 11px;
  color: #999999;
}
</style>
