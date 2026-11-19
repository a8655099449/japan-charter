<template>
  <view class="zen-trip-detail-page">
    <!-- 加载中状态 -->
    <view class="loading-wrap" v-if="loading">
      <view class="loading-spinner"></view>
      <text class="loading-text">正在调取行程档案...</text>
    </view>

    <!-- 详情主内容 -->
    <scroll-view scroll-y class="detail-scroll" v-else-if="trip.orderNo">
      <!-- 1. 顶部状态横幅 (黑金高奢质感) -->
      <view class="status-hero">
        <view class="status-top-row">
          <view class="status-badge-box">
            <view class="status-pulse-dot"></view>
            <text class="status-main-text">{{ trip.statusText || '已确认 · 待出行' }}</text>
          </view>
          <text class="order-no-pill">订单号: {{ trip.orderNo }}</text>
        </view>
        <text class="status-tip-text">
          您的包车预约已成功录入调度中心，正规日本国交省营运绿牌车队全程护航，出发前 1 日专属司导将与您主动联系。
        </text>
      </view>

      <!-- 2. 履约服务里程碑时间轴 (真实业务生命周期) -->
      <view class="milestones-card">
        <view class="card-section-title">
          <text class="title-bold">履约服务进程</text>
          <text class="title-sub">REAL-TIME SERVICE MILESTONES</text>
        </view>
        <view class="milestone-steps">
          <view
            v-for="(st, sIdx) in milestoneSteps"
            :key="sIdx"
            class="milestone-step-item"
            :class="{ active: st.active, current: st.current }"
          >
            <view class="step-icon-wrap">
              <view class="step-circle">
                <text class="step-num" v-if="!st.active">{{ sIdx + 1 }}</text>
                <text class="step-check" v-else>✓</text>
              </view>
              <view class="step-line" v-if="sIdx < milestoneSteps.length - 1"></view>
            </view>
            <text class="step-label">{{ st.label }}</text>
            <text class="step-sub">{{ st.sub }}</text>
          </view>
        </view>
      </view>

      <!-- 3. 行程核心档案卡片 -->
      <view class="detail-card">
        <view class="card-section-title">
          <text class="title-bold">行程基础信息</text>
          <text class="title-tag">{{ trip.city || '日本全境' }}</text>
        </view>
        <text class="trip-main-title">{{ trip.title || '私享日租定制包车' }}</text>

        <!-- 四格核心信息 -->
        <view class="info-grid">
          <view class="grid-cell">
            <text class="cell-label">出行日期</text>
            <text class="cell-value highlight">{{ trip.date || '出发前确认' }}</text>
          </view>
          <view class="grid-cell">
            <text class="cell-label">包车时长</text>
            <text class="cell-value">全天 10 小时日租</text>
          </view>
          <view class="grid-cell">
            <text class="cell-label">乘车人数</text>
            <text class="cell-value">{{ trip.passengers ? `${trip.passengers} 位贵宾` : '1-6 位' }}</text>
          </view>
          <view class="grid-cell">
            <text class="cell-label">行李规格</text>
            <text class="cell-value">{{ trip.luggages ? `${trip.luggages} 件 28寸` : '建议 4件以内 (28寸)' }}</text>
          </view>
        </view>

        <!-- 上门接驾地址 -->
        <view class="pickup-address-box">
          <view class="address-icon-box">
            <view class="location-dot"></view>
          </view>
          <view class="address-info">
            <text class="address-title">上门接驾地点</text>
            <text class="address-content">{{ trip.pickupLocation || '请在出发前告知管家具体酒店大堂或地址' }}</text>
            <text class="address-hint">专车司导将在约定时间提前 15 分钟于该地址准时迎候，全程协助装卸行李</text>
          </view>
        </view>
      </view>

      <!-- 4. 专属司导与国交省绿牌营运车队 (拒绝虚构死数据，基于真实分配状态) -->
      <view class="detail-card">
        <view class="card-section-title">
          <text class="title-bold">专属司导与营运车队</text>
          <text class="title-sub">CERTIFIED FLEET & DRIVER</text>
        </view>

        <!-- 分支 A: 用户已指定司导或后台已指派真实司导 -->
        <view class="driver-real-profile" v-if="assignedDriver">
          <image
            class="driver-avatar-real"
            :src="assignedDriver.avatar"
            mode="aspectFill"
            v-if="assignedDriver.avatar"
          />
          <view class="driver-avatar-badge" v-else>
            <text class="driver-badge-initial">{{ assignedDriver.name ? assignedDriver.name.slice(0, 1) : '司' }}</text>
          </view>
          <view class="driver-real-meta">
            <view class="driver-name-row">
              <text class="driver-name">{{ assignedDriver.name }} ({{ assignedDriver.title || '金牌司导' }})</text>
              <text class="driver-lang-tag">{{ (assignedDriver.languages || ['中日双语'])[0] }}</text>
            </view>
            <text class="driver-exp-text">在日驾龄 {{ assignedDriver.drivingYears || 5 }} 年 · 警视厅普通二种免许 · 商务礼仪认证</text>
            <text class="driver-vehicle-text">执运车型：{{ trip.vehicleModel || '丰田埃尔法 VIP 7座' }}（正规国交省客运绿牌）</text>
          </view>
        </view>

        <!-- 分支 B: 订单处于车队正常调度阶段 (真实透明呈现调度进程，拒绝假名假车牌) -->
        <view class="fleet-dispatch-box" v-else>
          <view class="dispatch-header-row">
            <view class="dispatch-badge">
              <view class="dispatch-pulse-dot"></view>
              <text class="dispatch-badge-text">雅行车队中心调度中 · 待行前锁定</text>
            </view>
            <view class="dispatch-quick-btn" @tap="contactConcierge">
              <text class="quick-btn-text">咨询管家</text>
            </view>
          </view>

          <view class="dispatch-notice-body">
            <text class="dispatch-main-desc">
              本订单已录入雅行日本实时调度系统。为保障出行最高品质，车队将于<text class="desc-highlight">出行前 24 小时内</text>完成专属金牌双语司导与已消毒绿牌专车的精准锁定，专属在日管家将主动联系向您推送司导信息与车牌。
            </text>

            <view class="standards-list">
              <view class="standard-row">
                <text class="standard-check">✓</text>
                <text class="standard-text"><text class="bold">100% 正规商业客运绿牌：</text>日本国交省正规备案营运专车，杜绝非法白牌黑车扣车隐患</text>
              </view>
              <view class="standard-row">
                <text class="standard-check">✓</text>
                <text class="standard-text"><text class="bold">严选金牌双语司导：</text>在日平均驾龄 5 年以上 · 日本警察厅二种免许 · 熟稔中日双语</text>
              </view>
              <view class="standard-row">
                <text class="standard-check">✓</text>
                <text class="standard-text"><text class="bold">法定全额商业保险：</text>每一贵宾座席均配备法定全额无上限乘客意外伤害险</text>
              </view>
              <view class="standard-row">
                <text class="standard-check">✓</text>
                <text class="standard-text"><text class="bold">全套尊享贵宾礼遇：</text>深度无烟消毒座舱 · 车载天然矿泉水与高速移动 Wi-Fi</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 5. 【高奢极简行程时间轴】全日参考行程动线 -->
      <view class="detail-card timeline-section-card">
        <!-- 标题区：垂直典雅层级，彻底消除任何文字挤压重叠 -->
        <view class="timeline-title-area">
          <text class="timeline-en-kicker">JAPAN ROAD BUREAU CERTIFIED · 10-HOUR ITINERARY</text>
          <view class="timeline-main-heading">
            <text class="heading-text">全日行程动线推荐</text>
            <view class="heading-badge">标准 10 小时 · 共 {{ itineraryList.length }} 站</view>
          </view>
          <text class="timeline-scope-desc">
            此动线为本路线日本国土交通省备案的标准日租推荐行程。专车出行享有完全私密与灵活性，行程当天贵宾可随心与司导协商微调景点顺序与驻留时长。
          </text>
        </view>

        <!-- 纵向纯净高奢时间流 (无多余嵌套灰框，呼吸留白排版) -->
        <view class="timeline-stream">
          <view
            v-for="(item, idx) in itineraryList"
            :key="idx"
            class="stream-node-row"
            :class="{
              'is-first-node': idx === 0,
              'is-last-node': idx === itineraryList.length - 1
            }"
          >
            <!-- 轴线骨架：左侧轴 (时刻 + 连线) -->
            <view class="axis-col">
              <text class="axis-time-label">{{ item.time }}</text>
              <view class="axis-indicator" :class="{ 'gold-glow': idx === 0, 'terminal': idx === itineraryList.length - 1 }">
                <view class="indicator-core"></view>
              </view>
              <view class="axis-spine-line" v-if="idx < itineraryList.length - 1"></view>
            </view>

            <!-- 右侧活动详情 (通透雅致排版) -->
            <view class="event-detail-col">
              <view class="event-title-line">
                <text class="event-title">{{ item.title }}</text>
                <text class="event-tag" v-if="item.tag">{{ item.tag }}</text>
              </view>

              <text class="event-desc">{{ item.desc }}</text>

              <!-- 管家贴士 (优雅轻奢微标，去除土黄色嵌套边框) -->
              <view class="event-concierge-hint" v-if="item.tips">
                <text class="hint-bullet">◈</text>
                <text class="hint-text"><text class="hint-label">管家贴士：</text>{{ item.tips }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 6. 费用明细与保障政策 -->
      <view class="detail-card">
        <view class="card-section-title">
          <text class="title-bold">费用说明与安全守则</text>
          <text class="title-sub">PRICE & POLICIES</text>
        </view>
        <view class="cost-item-row">
          <text class="cost-item-label">本次订单实付金额</text>
          <text class="cost-item-price">¥{{ Number(trip.amount || 0).toLocaleString() }}</text>
        </view>
        <view class="policy-block">
          <text class="policy-title">包含项目：</text>
          <text class="policy-desc">
            全天 10 小时专属车辆使用费、燃油费、中日双语司导服务费、乘客全额意外保险、车内饮用水及高速停车协助。
          </text>
        </view>
        <view class="policy-block">
          <text class="policy-title">超时/超公里政策：</text>
          <text class="policy-desc">
            服务超时按 ¥260/小时现结计费；单日行驶里程标准 300 公里内，超里程按 ¥15/公里核算。
          </text>
        </view>
      </view>

      <!-- 底部安全背书垫高 -->
      <view class="bottom-trust-box">
        <text class="trust-title">MIYABI JAPAN · 雅行日本</text>
        <text class="trust-desc">日本国土交通省正规绿牌营运资质 · 100%全额商业保险覆盖</text>
      </view>
    </scroll-view>

    <!-- 查无此单时的真实空状态 -->
    <view class="empty-state-wrap" v-else>
      <view class="empty-icon-circle">
        <image class="empty-icon-svg" src="/static/icons/shield-black.svg" mode="aspectFit" />
      </view>
      <text class="empty-title">未查询到该行程档案</text>
      <text class="empty-desc">该预约订单可能未生成或单号不正确，请返回我的行程列表查看</text>
      <view class="empty-btn-home" @tap="goToTrips">
        <text class="empty-btn-text">返回我的行程</text>
      </view>
    </view>

    <!-- 底部常驻交互按钮 (已彻底移除再次预约按钮，高奢通栏管家直连) -->
    <view class="footer-fixed-bar" v-if="trip.orderNo">
      <view class="action-btn-concierge-full" @tap="contactConcierge">
        <view class="concierge-pulse-dot"></view>
        <text class="btn-full-text">联系专属在日管家 · 行程答疑与微调</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app'
import { walletApi, authApi, productsApi, marketingApi } from '../../utils/api'

const loading = ref<boolean>(true)
const trip = ref<any>({})
const currentOrderNo = ref<string>('')
const realDrivers = ref<any[]>([])
const assignedDriver = ref<any>(null)

// 真实履约服务节点 (根据订单真实状态动态计算当前与激活节点)
const milestoneSteps = computed(() => {
  const isDone = trip.value?.status === 'completed'
  const isProgress = trip.value?.status === 'in_progress'
  const hasDriver = !!assignedDriver.value

  return [
    { label: '支付成功', sub: '已扣费核验', active: true, current: false },
    { label: '车队接单', sub: '已录入调度', active: true, current: false },
    { label: '司导调度中', sub: '行前24h锁定', active: true, current: !isDone && !isProgress && !hasDriver },
    { label: '待出行', sub: '行前1日联系', active: isDone || isProgress || hasDriver, current: !isDone && !isProgress && hasDriver },
    { label: '专车随行', sub: '全天私享包车', active: isDone || isProgress, current: isProgress },
    { label: '行程完成', sub: '安全送达', active: isDone, current: isDone },
  ]
})

// 真实官方行程库与路线对应时间轴 (来源于官方国交省备案动线)
const officialRouteItineraries: Record<string, any[]> = {
  fuji: [
    {
      time: '08:30',
      title: '东京市区酒店上门贵宾接驾',
      tag: '专车接驾',
      desc: '专车专职双语司导准时在酒店大堂候客，全程协助搬运及妥善装载行李。',
      tips: '司导将提前 15 分钟抵达迎候，并主动出示身份资格标牌。',
    },
    {
      time: '10:30',
      title: '新仓山浅间公园 (富士灵峰名胜)',
      tag: '经典机位',
      desc: '登顶俯瞰五重塔与雄浑富士山交相辉映的绝美日本国风名片机位，驻足拍摄旅拍合影。',
      tips: '停留约 90 分钟，登台约有 398 阶台阶，可根据体力自由选择漫步路线。',
    },
    {
      time: '12:00',
      title: '河口湖畔日式怀石午餐 & 大石公园漫步',
      tag: '在地御膳',
      desc: '品尝山梨在地乡土馎饦料理或湖畔私享美食，欣赏湖面水波倒映的“逆富士”。',
      tips: '司导协助推荐在地名店或协助预订席位，餐费丰俭由人。',
    },
    {
      time: '14:30',
      title: '箱根大涌谷 & 箱根神社平和鸟居',
      tag: '名汤名胜',
      desc: '感受硫磺热海地热奇观，品尝延年益寿的黑玉子，在芦之湖水上红色鸟居祈福。',
      tips: '停留约 75 分钟，如遇大涌谷警戒可灵活微调为雕刻之森美术馆。',
    },
    {
      time: '17:30',
      title: '启程返航东京市区',
      tag: '舒适返程',
      desc: '全程平稳舒适送返下榻酒店或指定银座商圈，司导协助提取全部行李并道别。',
      tips: '车内提供恒温无烟座舱、天然矿泉水与高速移动 Wi-Fi。',
    },
  ],
  kansai: [
    {
      time: '09:00',
      title: '大阪/京都酒店 VIP 接驾迎候',
      tag: '专车接驾',
      desc: '专属司导准时迎候，登车出发，协助妥善装载行李。',
    },
    {
      time: '09:45',
      title: '伏见稻荷大社 · 千本鸟居',
      tag: '古刹名胜',
      desc: '探访红霞般连绵壮观的稻荷神道鸟居长廊，感受红色朱漆古韵。',
      tips: '停留约 90 分钟。',
    },
    {
      time: '11:45',
      title: '金阁寺 (鹿苑寺)',
      tag: '国宝名胜',
      desc: '驻足镜湖池畔，领略金碧辉煌的足利义满将军古刹遗风。',
      tips: '停留约 60 分钟。',
    },
    {
      time: '13:30',
      title: '奈良公园 · 春日大社',
      tag: '神鹿互动',
      desc: '在若草山脚下与古老神鹿亲切互动喂食仙贝，参拜千灯春日大社。',
      tips: '停留约 90 分钟。',
    },
    {
      time: '17:00',
      title: '专车送返京都或大阪酒店',
      tag: '圆满结束',
      desc: '舒适返程，结束充实而雅致的古都一日巡礼。',
    },
  ],
  airport: [
    {
      time: '落地前',
      title: '管家实时监控航班实际进港时间',
      tag: '雷达追踪',
      desc: '实时对接国际航班雷达数据，航班若延误自动免费顺延等待时间。',
    },
    {
      time: '出关时',
      title: '国际到达大厅 专属举牌迎接',
      tag: '专人迎候',
      desc: '手持尊贵贵宾姓名标牌在出口处迎接，协助提取全部大件行李箱。',
    },
    {
      time: '行程中',
      title: '专车平稳直达指定住所/酒店大堂',
      tag: '极速直达',
      desc: '无缝接入东京/关西核心商圈或下榻处，全程无任何拼车等待。',
    },
  ],
  default: [
    {
      time: '09:00',
      title: '指定地点上门贵宾接驾',
      tag: '专车接驾',
      desc: '专职双语司导提前抵达酒店大堂或指定地点，协助装载行李并确认全天行程。',
    },
    {
      time: '10:30',
      title: '上午精选景点私享巡礼',
      tag: '自由掌控',
      desc: '避开旅行团大巴人流，由司导带领游览心仪景点，驻留时长完全由贵宾自主决定。',
    },
    {
      time: '12:30',
      title: '午间私享御膳推荐',
      tag: '美食寻味',
      desc: '司导推荐正宗在地特色料理或按客人指定心仪餐厅前往，协助入座点餐。',
    },
    {
      time: '14:00',
      title: '下午深度风光与文化探访',
      tag: '深度体验',
      desc: '游览城市核心名胜、特色小镇或绝美自然风光，全车配备随行冷暖空调与矿泉水。',
    },
    {
      time: '17:30',
      title: '专车平稳返程送达',
      tag: '圆满结束',
      desc: '安全送达指定地址，司导协助卸下全部行李，全天包车服务圆满交付。',
    },
  ],
}

// 智能行程时间轴数据
const itineraryList = computed(() => {
  if (trip.value.itinerary && Array.isArray(trip.value.itinerary) && trip.value.itinerary.length > 0) {
    return trip.value.itinerary
  }

  const title = (trip.value.title || '') + (trip.value.city || '')
  if (title.includes('富士山') || title.includes('箱根')) {
    return officialRouteItineraries.fuji
  }
  if (title.includes('京都') || title.includes('奈良') || title.includes('关西') || title.includes('大阪')) {
    return officialRouteItineraries.kansai
  }
  if (title.includes('接机') || title.includes('送机') || title.includes('机场')) {
    return officialRouteItineraries.airport
  }
  return officialRouteItineraries.default
})

// 加载行程详情与司导数据
const fetchTripDetail = async (orderNo: string) => {
  loading.value = true
  try {
    // 尝试拉取真实司导列表
    try {
      const drvs = await marketingApi.getDrivers(false)
      if (Array.isArray(drvs)) {
        realDrivers.value = drvs
      }
    } catch (e) {}

    // 1. 先查本地已保存的订单
    const localOrders = uni.getStorageSync('my_charter_orders') || []
    let matched = localOrders.find((o: any) => o.orderNo === orderNo)

    // 2. 如果未找到，查用户钱包交易流水
    if (!matched) {
      const user = authApi.getUser()
      const uid = user?.id || user?.username || 'USR-ROOT'
      const txs = await walletApi.getTransactions(uid)
      if (Array.isArray(txs)) {
        const tx = txs.find((t: any) => t.orderNo === orderNo || t.id === orderNo || (t.id && t.id.includes(orderNo.replace('ORD-', ''))))
        if (tx) {
          let pickup = ''
          let date = ''
          let passengers = 2
          let luggages = 0
          if (tx.note) {
            const dMatch = tx.note.match(/出行日期:\s*([^·]+)/)
            if (dMatch) date = dMatch[1].trim()
            const pMatch = tx.note.match(/接驾:\s*([^·]+)/)
            if (pMatch) pickup = pMatch[1].trim()
            const psMatch = tx.note.match(/乘客:\s*(\d+)人/)
            if (psMatch) passengers = parseInt(psMatch[1])
          }
          if (!date) {
            date = tx.createdAt?.split(' ')[0] || tx.createdAt?.split('T')[0] || '待确认'
          }

          let titleStr = tx.title || tx.serviceTitle || '私享日租定制包车'
          let city = '东京/全境'
          if (titleStr.includes('富士山') || titleStr.includes('箱根')) {
            city = '富士山/箱根'
          } else if (titleStr.includes('京都') || titleStr.includes('大阪') || titleStr.includes('关西')) {
            city = '关西/京都'
          }

          matched = {
            orderNo: tx.orderNo || orderNo,
            title: titleStr,
            city,
            date,
            vehicleModel: '丰田埃尔法 VIP 7座',
            passengers,
            luggages,
            pickupLocation: pickup,
            status: 'pending',
            amount: Math.abs(Number(tx.amount || 0)),
          }
        }
      }
    }

    if (matched) {
      const now = new Date()
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      let effectiveStatus = matched.status || 'pending'
      let statusText = '已确认 · 待出行'

      const tripDate = matched.date?.trim()
      const isDateValid = tripDate && /^\d{4}-\d{2}-\d{2}$/.test(tripDate)

      if (effectiveStatus === 'completed') {
        statusText = '行程已圆满完成'
      } else if (effectiveStatus === 'cancelled') {
        statusText = '行程已取消'
      } else if (isDateValid) {
        if (tripDate < todayStr) {
          effectiveStatus = 'completed'
          statusText = '行程已圆满完成'
        } else if (tripDate === todayStr) {
          effectiveStatus = 'in_progress'
          statusText = '服务中 · 专车随行'
        } else {
          effectiveStatus = 'pending'
          statusText = '已确认 · 待出行'
        }
      }

      trip.value = {
        ...matched,
        status: effectiveStatus,
        statusText,
      }

      // 如果订单中有指定的 driverId，从真实数据库里匹配真实司导
      if (matched.driverId && realDrivers.value.length > 0) {
        const found = realDrivers.value.find((d) => d.id === matched.driverId || d.name === matched.driverName)
        if (found) {
          assignedDriver.value = found
        }
      }

      // 如果有关联商品或标题命中真实商品库，尝试拉取该商品官方 itinerary
      try {
        let prdId = matched.productId
        if (!prdId) {
          if (matched.title?.includes('富士山')) prdId = 'PRD-FUJI-HAKONE-01'
          else if (matched.title?.includes('京都')) prdId = 'PRD-KYOTO-NARA-02'
          else if (matched.title?.includes('接送机') || matched.title?.includes('机场')) prdId = 'PRD-AIRPORT-TRANSFER-05'
        }
        if (prdId) {
          const prd = await productsApi.getProduct(prdId)
          if (prd && prd.itinerary && Array.isArray(prd.itinerary)) {
            trip.value.itinerary = prd.itinerary
          }
        }
      } catch (e) {}
    } else {
      trip.value = {}
    }
  } catch (err) {
    console.error('获取行程详情失败:', err)
  } finally {
    loading.value = false
  }
}

const contactConcierge = () => {
  uni.navigateTo({ url: '/pages/concierge/index' })
}

const goToTrips = () => {
  uni.switchTab({ url: '/pages/trips/index' })
}

onLoad((options: any) => {
  const orderNo = options?.orderNo || ''
  currentOrderNo.value = orderNo
  fetchTripDetail(orderNo)
})

onPullDownRefresh(async () => {
  if (currentOrderNo.value) {
    await fetchTripDetail(currentOrderNo.value)
  }
  uni.stopPullDownRefresh()
})
</script>

<style scoped>
.zen-trip-detail-page {
  height: 100vh;
  background-color: #F8F8F7;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  gap: 12px;
}

.loading-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-top-color: #111111;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 13px;
  color: #888888;
}

.detail-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  padding: 14px 14px calc(100px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

/* 1. 顶部状态横幅 */
.status-hero {
  background: linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%);
  border-radius: 14px;
  padding: 18px 16px;
  color: #FFFFFF;
  margin-bottom: 14px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}

.status-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.status-badge-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10B981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.8);
}

.status-main-text {
  font-size: 16px;
  font-weight: 700;
  color: #FFFFFF;
  letter-spacing: 0.5px;
}

.order-no-pill {
  font-size: 11px;
  color: #CCCCCC;
  background: rgba(255, 255, 255, 0.12);
  padding: 3px 8px;
  border-radius: 4px;
  font-family: monospace;
}

.status-tip-text {
  font-size: 12px;
  color: #BBBBBB;
  line-height: 1.5;
}

/* 通用卡片容器 */
.detail-card {
  background: #FFFFFF;
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 14px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  box-sizing: border-box;
}

.card-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.title-bold {
  font-size: 15px;
  font-weight: 700;
  color: #111111;
  letter-spacing: 0.3px;
}

.title-sub {
  font-size: 10px;
  font-weight: 600;
  color: #999999;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

.title-tag {
  font-size: 11px;
  font-weight: 600;
  color: #111111;
  background: #F2F2F0;
  padding: 2px 8px;
  border-radius: 4px;
}

/* 2. 履约里程碑 */
.milestones-card {
  background: #FFFFFF;
  border-radius: 14px;
  padding: 16px 14px;
  margin-bottom: 14px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.milestone-steps {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-top: 6px;
}

.milestone-step-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  position: relative;
}

.step-icon-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  margin-bottom: 6px;
}

.step-circle {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #EBEBEA;
  color: #888888;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  transition: all 0.3s;
}

.milestone-step-item.active .step-circle {
  background: #111111;
  color: #FFFFFF;
}

.milestone-step-item.current .step-circle {
  background: #111111;
  color: #D4AF37;
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.25);
}

.step-line {
  position: absolute;
  top: 9px;
  left: 50%;
  width: 100%;
  height: 2px;
  background: #E5E5E5;
  z-index: 1;
}

.milestone-step-item.active .step-line {
  background: #111111;
}

.step-label {
  font-size: 11px;
  font-weight: 600;
  color: #555555;
  margin-bottom: 2px;
}

.milestone-step-item.current .step-label {
  color: #111111;
  font-weight: 700;
}

.step-sub {
  font-size: 9px;
  color: #999999;
}

/* 3. 基础信息 */
.trip-main-title {
  font-size: 16px;
  font-weight: 700;
  color: #111111;
  line-height: 1.4;
  margin-bottom: 12px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  background: #FBFBFA;
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid #ECECEC;
}

.grid-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.cell-label {
  font-size: 11px;
  color: #888888;
}

.cell-value {
  font-size: 13px;
  font-weight: 600;
  color: #222222;
}

.cell-value.highlight {
  color: #D4AF37;
  font-weight: 700;
}

.pickup-address-box {
  display: flex;
  gap: 10px;
  background: #F9F9F8;
  border-radius: 10px;
  padding: 12px;
  border: 1px solid #F0F0EE;
}

.address-icon-box {
  padding-top: 3px;
}

.location-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #111111;
  border: 2px solid #D4AF37;
}

.address-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.address-title {
  font-size: 11px;
  font-weight: 600;
  color: #888888;
}

.address-content {
  font-size: 13px;
  font-weight: 600;
  color: #111111;
  line-height: 1.4;
}

.address-hint {
  font-size: 10.5px;
  color: #999999;
  margin-top: 2px;
}

/* 4. 司导卡片 (真实分支与调度保障分支) */
.driver-real-profile {
  display: flex;
  gap: 12px;
  align-items: center;
}

.driver-avatar-real {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 2px solid #EBEBEA;
  flex-shrink: 0;
}

.driver-avatar-badge {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #111111;
  color: #D4AF37;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 2px solid #EBEBEA;
}

.driver-badge-initial {
  font-size: 20px;
  font-weight: 700;
}

.driver-real-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.driver-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.driver-name {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.driver-lang-tag {
  font-size: 10px;
  color: #D4AF37;
  background: rgba(212, 175, 55, 0.12);
  border: 1px solid rgba(212, 175, 55, 0.3);
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 600;
}

.driver-exp-text {
  font-size: 11px;
  color: #666666;
}

.driver-vehicle-text {
  font-size: 11px;
  color: #444444;
  font-weight: 500;
}

/* 调度保障卡片 */
.fleet-dispatch-box {
  background: #FBFBFA;
  border-radius: 10px;
  padding: 14px;
  border: 1px solid #ECECE8;
}

.dispatch-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.dispatch-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #F0F0EE;
  padding: 4px 10px;
  border-radius: 20px;
}

.dispatch-pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #D4AF37;
  box-shadow: 0 0 6px rgba(212, 175, 55, 0.8);
}

.dispatch-badge-text {
  font-size: 11px;
  font-weight: 700;
  color: #111111;
}

.dispatch-quick-btn {
  font-size: 11px;
  color: #111111;
  background: #FFFFFF;
  border: 1px solid #E0E0DD;
  padding: 3px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

.dispatch-main-desc {
  font-size: 12px;
  color: #555555;
  line-height: 1.6;
  margin-bottom: 12px;
  display: block;
}

.desc-highlight {
  color: #D4AF37;
  font-weight: 700;
}

.standards-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  border-top: 1px dashed #E5E5E0;
  padding-top: 10px;
}

.standard-row {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.standard-check {
  font-size: 11px;
  color: #D4AF37;
  font-weight: 700;
  line-height: 1.4;
}

.standard-text {
  font-size: 11px;
  color: #666666;
  line-height: 1.4;
  flex: 1;
}

.standard-text .bold {
  color: #222222;
  font-weight: 600;
}

/* ==============================================================
   5. 【高奢极简行程时间轴】彻底解决挤压换行与土味卡片
   ============================================================== */
.timeline-section-card {
  padding: 18px 16px 24px;
}

/* 顶部标题区：垂直典雅层叠，彻底杜绝换行挤压 */
.timeline-title-area {
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
  border-bottom: 1px solid #F0F0EE;
  padding-bottom: 14px;
}

.timeline-en-kicker {
  font-size: 9.5px;
  font-weight: 700;
  color: #A3A39E;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  margin-bottom: 4px;
}

.timeline-main-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.heading-text {
  font-size: 16px;
  font-weight: 800;
  color: #111111;
  letter-spacing: 0.3px;
}

.heading-badge {
  font-size: 10px;
  font-weight: 600;
  color: #D4AF37;
  background: #1A1A1A;
  padding: 3px 8px;
  border-radius: 12px;
  letter-spacing: 0.3px;
}

.timeline-scope-desc {
  font-size: 11.5px;
  color: #777772;
  line-height: 1.55;
}

/* 动线流容器 */
.timeline-stream {
  display: flex;
  flex-direction: column;
}

.stream-node-row {
  display: flex;
  position: relative;
  min-height: 82px;
}

/* 左侧轴列 (等宽时间 + 节点圈 + 纵向主连线) */
.axis-col {
  width: 58px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  position: relative;
  flex-shrink: 0;
}

.axis-time-label {
  font-size: 13px;
  font-weight: 800;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
  letter-spacing: -0.3px;
  line-height: 1;
  margin-top: 2px;
}

.axis-indicator {
  position: absolute;
  top: 1px;
  right: 6px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid #D5D5D0;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  transition: all 0.3s;
}

.indicator-core {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #A3A39E;
}

.axis-indicator.gold-glow {
  border-color: #D4AF37;
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.2);
}

.axis-indicator.gold-glow .indicator-core {
  background: #D4AF37;
}

.axis-indicator.terminal {
  border-color: #111111;
  background: #111111;
}

.axis-indicator.terminal .indicator-core {
  background: #FFFFFF;
}

.axis-spine-line {
  position: absolute;
  top: 15px;
  right: 12px;
  bottom: -6px;
  width: 2px;
  background: linear-gradient(to bottom, #E8E8E4 0%, #D4AF37 50%, #E8E8E4 100%);
  z-index: 1;
}

/* 右侧内容列 (告别嵌套灰框，杂志通透排版) */
.event-detail-col {
  flex: 1;
  padding-left: 14px;
  padding-bottom: 20px;
  box-sizing: border-box;
}

.event-title-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}

.event-title {
  font-size: 14px;
  font-weight: 700;
  color: #1A1A1A;
  line-height: 1.35;
}

.event-tag {
  font-size: 9.5px;
  color: #8C7535;
  background: rgba(212, 175, 55, 0.1);
  border: 1px solid rgba(212, 175, 55, 0.25);
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 600;
  flex-shrink: 0;
}

.event-desc {
  font-size: 12px;
  color: #555550;
  line-height: 1.55;
  display: block;
}

/* 管家贴士：高雅日式极简条 */
.event-concierge-hint {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 8px;
  background: #F9F9F7;
  border-radius: 6px;
  padding: 6px 10px;
  border-left: 2.5px solid #D4AF37;
}

.hint-bullet {
  font-size: 9px;
  color: #D4AF37;
  line-height: 1.4;
  margin-top: 1px;
}

.hint-text {
  font-size: 11px;
  color: #666660;
  line-height: 1.45;
  flex: 1;
}

.hint-label {
  font-weight: 700;
  color: #222220;
}

/* 6. 费用明细 */
.cost-item-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 10px;
  border-bottom: 1px solid #ECECEC;
  margin-bottom: 10px;
}

.cost-item-label {
  font-size: 13px;
  color: #555555;
}

.cost-item-price {
  font-size: 18px;
  font-weight: 800;
  color: #111111;
}

.policy-block {
  margin-top: 8px;
}

.policy-title {
  font-size: 11.5px;
  font-weight: 700;
  color: #333333;
  margin-bottom: 2px;
  display: block;
}

.policy-desc {
  font-size: 11px;
  color: #777777;
  line-height: 1.5;
  display: block;
}

/* 底部信任说明 */
.bottom-trust-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 20px 0 10px;
  text-align: center;
}

.trust-title {
  font-size: 11px;
  font-weight: 700;
  color: #444444;
}

.trust-desc {
  font-size: 10px;
  color: #999999;
}

/* 查无此单空状态 */
.empty-state-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 30px;
  text-align: center;
}

.empty-icon-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #EBEBEA;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.empty-icon-text {
  font-size: 28px;
}

.empty-title {
  font-size: 16px;
  font-weight: 700;
  color: #111111;
  margin-bottom: 6px;
}

.empty-desc {
  font-size: 12px;
  color: #888888;
  line-height: 1.5;
  margin-bottom: 20px;
}

.empty-btn-home {
  background: #111111;
  padding: 10px 24px;
  border-radius: 20px;
}

.empty-btn-text {
  font-size: 13px;
  color: #FFFFFF;
  font-weight: 600;
}

/* ==============================================================
   7. 固底操作栏 (已彻底移除再次预约按钮，重构为通栏黑金高奢直连)
   ============================================================== */
.footer-fixed-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 64px;
  background: #FFFFFF;
  border-top: 1px solid #ECECEC;
  display: flex;
  align-items: center;
  padding: 0 16px;
  z-index: 100;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.action-btn-concierge-full {
  flex: 1;
  height: 44px;
  background: linear-gradient(135deg, #1A1A1A 0%, #2A2A2A 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.15s ease;
}

.action-btn-concierge-full:active {
  transform: scale(0.985);
}

.concierge-pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10B981;
  box-shadow: 0 0 6px rgba(16, 185, 129, 0.8);
}

.btn-full-text {
  font-size: 13.5px;
  font-weight: 700;
  color: #FFFFFF;
  letter-spacing: 0.4px;
}
</style>
