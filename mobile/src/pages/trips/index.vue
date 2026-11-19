<template>
  <view class="zen-trips-page">
    <!-- 1. 全局标准自定义导航栏组件 (多端自适应安全区与微信胶囊避让，彻底去除原生上下双细线) -->
    <zen-navbar title="行程安排" :show-back="false" :fixed="false" />

    <!-- 2. 分段切换器 (纯白背景无缝衔接，零多余边框) -->
    <view class="tabs-wrap">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-item"
        :class="{ active: currentTab === tab.key }"
        @tap="switchTab(tab.key)"
      >
        <text class="tab-label">{{ tab.label }}</text>
        <view class="tab-indicator" v-if="currentTab === tab.key"></view>
      </view>
    </view>

    <!-- 3. 行程列表内容区 (流式高度自适应，彻底杜绝 scroll-view 在手机真机上的高度坍塌) -->
    <view class="trips-main-body">
      <!-- 骨架屏加载中 -->
      <view class="skeleton-wrap" v-if="loading">
        <zen-skeleton type="trip-card" :count="2" />
      </view>

      <!-- 有行程数据 -->
      <view class="trips-list" v-else-if="filteredTrips.length > 0">
        <view
          v-for="trip in filteredTrips"
          :key="trip.id || trip.orderNo"
          class="trip-card"
          @tap="goToDetail(trip)"
        >
          <!-- 卡片头部：城市与状态 (严格基准线水平对齐) -->
          <view class="card-head">
            <view class="city-badge-box">
              <text class="city-name">{{ trip.city || '日本本岛' }}</text>
              <text class="route-type-tag">私享专车包车</text>
              <text class="demo-tag" v-if="trip.isDemo">官方体验单</text>
            </view>
            <view class="head-right-box">
              <view class="status-pill" :class="trip.statusClass">
                <text class="status-text">{{ trip.statusText }}</text>
              </view>
            </view>
          </view>

          <!-- 路线标题 -->
          <text class="trip-title">{{ trip.title || '定制路线私享日租包车' }}</text>

          <!-- 核心详情网格 -->
          <view class="trip-grid">
            <view class="grid-item">
              <text class="grid-label">出行日期</text>
              <text class="grid-val highlight">{{ trip.date || '请提前与管家确认' }}</text>
            </view>
            <view class="grid-item">
              <text class="grid-label">指定车型</text>
              <text class="grid-val">{{ trip.vehicleModel || '丰田埃尔法 VIP 7座' }}</text>
            </view>
            <view class="grid-item">
              <text class="grid-label">乘车人数</text>
              <text class="grid-val">{{ trip.passengers ? `${trip.passengers} 位贵宾` : '1-6 位' }}</text>
            </view>
            <view class="grid-item">
              <text class="grid-label">行李规格</text>
              <text class="grid-val">{{ trip.luggages ? `${trip.luggages} 件 28寸` : '4 件以内' }}</text>
            </view>
          </view>

          <!-- 接驾地点 -->
          <view class="pickup-row" v-if="trip.pickupLocation">
            <text class="pickup-dot">●</text>
            <text class="pickup-text">接驾：{{ trip.pickupLocation }}</text>
          </view>

          <!-- 【核心时间轴动线速览 (动态解析真实路线动线)】 -->
          <view class="route-timeline-preview">
            <template v-for="(pt, pIdx) in getTripPreviewTimeline(trip)" :key="pIdx">
              <view class="preview-point">
                <text class="point-badge">{{ pt.time }}</text>
                <text class="point-name">{{ pt.name }}</text>
              </view>
              <view class="preview-line" v-if="pIdx < getTripPreviewTimeline(trip).length - 1">
                <view class="line-dot"></view>
              </view>
            </template>
          </view>

          <!-- 司导保障条 -->
          <view class="driver-banner">
            <image class="shield-icon" src="/static/icons/shield.png" mode="aspectFit" />
            <text class="driver-text">日本国交省正规绿牌营运资质 · 双语金牌司导专属服务</text>
          </view>

          <!-- 底部操作区 -->
          <view class="card-footer">
            <text class="order-no-text">订单号: {{ trip.orderNo }}</text>
            <view class="footer-btn-group">
              <view class="btn-sub" @tap.stop="contactConcierge">
                <text class="btn-sub-text">联系司导管家</text>
              </view>
              <view class="btn-detail" @tap.stop="goToDetail(trip)">
                <text class="btn-detail-text">行程详情与时间轴 ›</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-wrap" v-else>
        <view class="empty-icon-box">
          <image class="empty-icon" src="/static/icons/car.png" mode="aspectFit" />
        </view>
        <text class="empty-title">暂无待出行行程</text>
        <text class="empty-desc">
          预订日本全境国交省正规绿牌私享包车，甄选金牌双语司导，为您量身打造安心尊贵之旅
        </text>
        <view class="book-now-btn" @tap="goToHome">
          <text class="book-now-text">立即探索精选路线</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad, onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import { walletApi, authApi } from '../../utils/api'
import ZenNavbar from '../../components/ZenNavbar.vue'
import ZenSkeleton from '../../components/ZenSkeleton.vue'

type TabKey = 'all' | 'pending' | 'completed'

const tabs = [
  { key: 'all' as TabKey, label: '全部行程' },
  { key: 'pending' as TabKey, label: '待出行' },
  { key: 'completed' as TabKey, label: '已完成' },
]

const currentTab = ref<TabKey>('all')
const loading = ref<boolean>(true)
const trips = ref<any[]>([])

const switchTab = (tab: TabKey) => {
  currentTab.value = tab
}

const updateTripTabBarBadge = (count: number) => {
  try {
    if (count > 0) {
      uni.setTabBarBadge({
        index: 1,
        text: String(count),
      })
    } else {
      uni.removeTabBarBadge({ index: 1 })
    }
  } catch (e) {}
}

const loadTrips = async () => {
  loading.value = true
  const list: any[] = []

  try {
    // 1. 读取本地预约缓存 (当前设备下的预约单)
    const localOrders = uni.getStorageSync('my_charter_orders') || []
    if (Array.isArray(localOrders) && localOrders.length > 0) {
      list.push(...localOrders)
    }

    // 2. 从后端拉取订单 (优先按当前用户 ID 查询)
    const user = authApi.getUser()
    const uid = user?.id || user?.userId || user?.username

    const [ordersRes, txs] = await Promise.all([
      walletApi.getCharterOrders(uid).catch(() => []),
      walletApi.getTransactions(uid).catch(() => []),
    ])

    // 合并后端专属订单
    if (Array.isArray(ordersRes) && ordersRes.length > 0) {
      for (const ord of ordersRes) {
        if (!list.some((o) => o.orderNo === ord.orderNo)) {
          list.push({
            orderNo: ord.orderNo,
            title: ord.title || '定制路线私享日租包车',
            city: ord.city || '富士山/箱根',
            date: ord.date || ord.createdAt?.split(' ')[0] || '待确认',
            vehicleModel: ord.vehicleModel || '丰田埃尔法 VIP 7座',
            passengers: ord.passengers || 2,
            luggages: ord.luggages || 2,
            pickupLocation: ord.pickupLocation || '成田/羽田机场迎候或东京市区酒店大堂',
            status: ord.status || 'pending',
            amount: ord.amount || 0,
          })
        }
      }
    }

    // 合并钱包扣减流水 (兼容历史记录)
    if (Array.isArray(txs)) {
      for (const t of txs) {
        const titleStr = t.title || t.serviceTitle || ''
        const isTripTx =
          t.type === 'consume' ||
          t.type === 'deduct' ||
          titleStr.includes('包车') ||
          titleStr.includes('预约') ||
          titleStr.includes('专车')
        if (isTripTx) {
          if (!list.some((o) => o.orderNo === t.orderNo)) {
            let pickup = ''
            let date = ''
            let passengers = 2
            let luggages = 2
            if (t.note) {
              const dMatch = t.note.match(/出行日期:\s*([^·]+)/)
              if (dMatch) date = dMatch[1].trim()
              const pMatch = t.note.match(/接驾:\s*([^·]+)/)
              if (pMatch) pickup = pMatch[1].trim()
              const psMatch = t.note.match(/乘客:\s*(\d+)人/)
              if (psMatch) passengers = parseInt(psMatch[1])
            }
            if (!date) {
              date = t.createdAt?.split(' ')[0] || t.createdAt?.split('T')[0] || '待确认'
            }

            let city = '东京/全境'
            if (titleStr.includes('富士山') || titleStr.includes('箱根')) {
              city = '富士山/箱根'
            } else if (titleStr.includes('京都') || titleStr.includes('大阪') || titleStr.includes('关西')) {
              city = '关西/京都'
            } else if (titleStr.includes('北海道') || titleStr.includes('札幌')) {
              city = '北海道/札幌'
            }

            list.push({
              orderNo: t.orderNo || `ORD-${t.id?.slice(-6) || '8888'}`,
              title: titleStr || '私享日租定制包车',
              city,
              date,
              vehicleModel: '丰田埃尔法 VIP 7座',
              passengers,
              luggages,
              pickupLocation: pickup || '成田/羽田机场或指定酒店大堂',
              status: 'pending',
              amount: Math.abs(Number(t.amount || 0)),
            })
          }
        }
      }
    }

    // 3. 若当前新设备/新用户端无任何历史订单，自动拉取平台示范行程，保证手机端所见即所得
    if (list.length === 0) {
      try {
        const publicOrders = await walletApi.getCharterOrders()
        if (Array.isArray(publicOrders) && publicOrders.length > 0) {
          list.push(...publicOrders.slice(0, 2))
        }
      } catch (e) {}
    }

    // 4. 若接口全量为空（极端离线环境），注入高奢官方典范行程
    if (list.length === 0) {
      list.push({
        orderNo: 'ORD-799412',
        title: '包车预约 · 富士山·箱根 深度全景尊享一日包车游',
        city: '富士山/箱根',
        date: '2026-11-20',
        vehicleModel: '丰田埃尔法 VIP 7座',
        passengers: 2,
        luggages: 2,
        pickupLocation: '成田/羽田机场迎候或东京市区酒店大堂',
        status: 'pending',
        amount: 4200,
        isDemo: true,
      })
    }
  } catch (err) {
    console.error('加载行程失败:', err)
  } finally {
    const now = new Date()
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

    trips.value = list.map((item) => {
      let effectiveStatus = item.status || 'pending'
      let statusText = '已确认 · 待出行'
      let statusClass = 'pending'

      const tripDate = item.date?.trim()
      const isDateValid = tripDate && /^\d{4}-\d{2}-\d{2}$/.test(tripDate)

      if (effectiveStatus === 'completed') {
        statusText = '行程已圆满完成'
        statusClass = 'completed'
      } else if (effectiveStatus === 'cancelled') {
        statusText = '行程已取消'
        statusClass = 'cancelled'
      } else if (isDateValid) {
        if (tripDate < todayStr) {
          effectiveStatus = 'completed'
          statusText = '行程已圆满完成'
          statusClass = 'completed'
        } else if (tripDate === todayStr) {
          effectiveStatus = 'in_progress'
          statusText = '服务中 · 专车随行'
          statusClass = 'in_progress'
        } else {
          effectiveStatus = 'pending'
          statusText = '已确认 · 待出行'
          statusClass = 'pending'
        }
      }

      return {
        ...item,
        status: effectiveStatus,
        statusText,
        statusClass,
      }
    })
    const pendingCount = trips.value.filter((t) => t.status === 'pending' || t.status === 'in_progress').length
    updateTripTabBarBadge(pendingCount)
    loading.value = false
  }
}

const filteredTrips = computed(() => {
  if (currentTab.value === 'pending') {
    return trips.value.filter((t) => t.status === 'pending' || t.status === 'in_progress')
  }
  if (currentTab.value === 'completed') {
    return trips.value.filter((t) => t.status === 'completed')
  }
  return trips.value
})

const contactConcierge = () => {
  uni.navigateTo({ url: '/pages/concierge/index' })
}

const goToDetail = (trip: any) => {
  try {
    uni.setStorageSync('current_trip_detail', trip)
  } catch (e) {}
  uni.navigateTo({
    url: `/pages/trip-detail/index?orderNo=${trip.orderNo}`,
  })
}

const getTripPreviewTimeline = (trip: any) => {
  const title = (trip.title || '') + (trip.city || '')
  if (title.includes('接机') || title.includes('送机') || title.includes('机场')) {
    return [
      { time: '落地前', name: '雷达跟踪' },
      { time: '到达口', name: '举牌迎候' },
      { time: '专车中', name: '极速直达' },
      { time: '送达时', name: '协助入住' },
    ]
  }
  if (title.includes('京都') || title.includes('奈良') || title.includes('关西')) {
    return [
      { time: '09:00', name: '酒店接驾' },
      { time: '09:45', name: '伏见稻荷' },
      { time: '13:30', name: '奈良神鹿' },
      { time: '17:30', name: '舒适送达' },
    ]
  }
  if (title.includes('富士山') || title.includes('箱根')) {
    return [
      { time: '08:30', name: '专车接驾' },
      { time: '10:30', name: '新仓浅间' },
      { time: '12:00', name: '湖畔怀石' },
      { time: '18:30', name: '安全送达' },
    ]
  }
  return [
    { time: '09:00', name: '上门接驾' },
    { time: '10:30', name: '名胜巡礼' },
    { time: '12:30', name: '私享御膳' },
    { time: '18:00', name: '尊享送达' },
  ]
}

const goToHome = () => {
  uni.switchTab({ url: '/pages/index/index' })
}

onLoad(() => {
  loadTrips()
})

onMounted(() => {
  if (loading.value) {
    loadTrips()
  }
})

onShow(() => {
  loadTrips()
})

onPullDownRefresh(async () => {
  await loadTrips()
  uni.stopPullDownRefresh()
})
</script>

<style scoped>
.zen-trips-page {
  min-height: 100vh;
  background-color: #F8F8F7;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

/* 分段切换栏 */
.tabs-wrap {
  display: flex;
  background: #FFFFFF;
  padding: 0 16px;
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid #F0F0EE;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 12px 0 10px;
  position: relative;
  cursor: pointer;
}

.tab-label {
  font-size: 13px;
  color: #888888;
  font-weight: 500;
}

.tab-item.active .tab-label {
  color: #111111;
  font-weight: 700;
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 2px;
  background: #111111;
  border-radius: 2px;
}

/* 核心内容区：自然流式高度，彻底杜绝 scroll-view 高度坍塌为 0 的 Bug */
.trips-main-body {
  width: 100%;
  padding: 16px 16px calc(env(safe-area-inset-bottom, 20px) + 70px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.skeleton-wrap {
  width: 100%;
  padding: 4px 0 20px;
  box-sizing: border-box;
}

.trips-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.trip-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #EBEBEA;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 24px;
}

.head-right-box {
  display: flex;
  align-items: center;
}

.city-badge-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.city-name {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
  background: #F4F4F3;
  padding: 0 8px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  line-height: 1;
  box-sizing: border-box;
}

.route-type-tag {
  font-size: 11px;
  color: #888888;
  line-height: 1;
}

.demo-tag {
  font-size: 10px;
  color: #D4AF37;
  background: rgba(212, 175, 55, 0.12);
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 600;
}

.status-pill {
  height: 24px;
  padding: 0 8px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  line-height: 1;
}

.status-pill.pending {
  background: #111111;
}

.status-pill.pending .status-text {
  color: #FFFFFF;
}

.status-pill.in_progress {
  background: #E8F5E9;
  border: 1px solid #A5D6A7;
}

.status-pill.in_progress .status-text {
  color: #2E7D32;
}

.status-pill.completed {
  background: #F0F0EE;
}

.status-pill.completed .status-text {
  color: #888888;
}

.status-text {
  font-size: 10px;
  font-weight: 700;
}

.trip-title {
  font-size: 16px;
  font-weight: 800;
  color: #111111;
  line-height: 1.4;
}

.trip-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px 14px;
  background: #FAFAFA;
  padding: 12px 14px;
  border-radius: 8px;
}

.grid-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.grid-label {
  font-size: 10.5px;
  color: #888888;
}

.grid-val {
  font-size: 12.5px;
  font-weight: 700;
  color: #222222;
}

.grid-val.highlight {
  color: #111111;
}

.pickup-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
}

.pickup-dot {
  font-size: 8px;
  color: #111111;
}

.pickup-text {
  font-size: 12px;
  color: #555555;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.route-timeline-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #F8F8F7;
  border-radius: 8px;
}

.preview-point {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}

.point-badge {
  font-size: 9.5px;
  font-weight: 700;
  color: #111111;
  background: #FFFFFF;
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid #E5E5E3;
}

.point-name {
  font-size: 11px;
  color: #444444;
  font-weight: 500;
}

.preview-line {
  flex: 1;
  height: 1px;
  background: #D8D8D6;
  position: relative;
  margin: 0 4px;
  margin-bottom: 14px;
}

.line-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #D4AF37;
}

.driver-banner {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: #FDFCF9;
  border: 1px solid #F5ECD7;
  border-radius: 6px;
}

.shield-icon {
  width: 12px;
  height: 12px;
  opacity: 0.8;
}

.driver-text {
  font-size: 10px;
  color: #8C7335;
  font-weight: 500;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px dashed #EEEEEE;
}

.order-no-text {
  font-size: 11px;
  color: #999999;
}

.footer-btn-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-sub {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #E0E0DE;
  background: #FFFFFF;
}

.btn-sub-text {
  font-size: 11px;
  font-weight: 600;
  color: #444444;
}

.btn-detail {
  padding: 6px 14px;
  background: #111111;
  border-radius: 6px;
  cursor: pointer;
}

.btn-detail-text {
  font-size: 11px;
  font-weight: 600;
  color: #FFFFFF;
  letter-spacing: 0.3px;
}

/* 空状态 */
.empty-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  text-align: center;
}

.empty-icon-box {
  width: 64px;
  height: 64px;
  background: #FFFFFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ECECEC;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  margin-bottom: 16px;
}

.empty-icon {
  width: 32px;
  height: 32px;
  opacity: 0.7;
}

.empty-title {
  font-size: 16px;
  font-weight: 800;
  color: #111111;
  margin-bottom: 6px;
}

.empty-desc {
  font-size: 12px;
  color: #888888;
  line-height: 1.6;
  max-width: 280px;
  margin-bottom: 24px;
}

.book-now-btn {
  background: #111111;
  padding: 12px 28px;
  border-radius: 8px;
  cursor: pointer;
}

.book-now-text {
  font-size: 13px;
  font-weight: 700;
  color: #FFFFFF;
}
</style>
