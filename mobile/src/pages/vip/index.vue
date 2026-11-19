<template>
  <view class="vip-page-wrap">
    <!-- 1. 顶部奢雅标头卡片 -->
    <view class="vip-header-card">
      <view class="vip-header-badge">
        <image class="crown-icon" src="/static/icons/crown.png" mode="aspectFit" />
        <text class="badge-text">NAGIO VIP PRIVILEGE</text>
      </view>
      <text class="vip-main-title">创専 · VIP 尊享会籍体系</text>
      <text class="vip-subtitle">全单专享 8 ~ 95 折 · 尊荣绿牌商业车队 · 权益永久有效</text>

      <!-- 用户当前身份状态感知条 -->
      <view class="user-status-strip" v-if="wallet.tierName || currentTierName">
        <view class="status-strip-left">
          <text class="status-prefix">当前会籍：</text>
          <text class="status-name">{{ currentTierName }}</text>
          <text class="status-discount" v-if="currentDiscountText">（{{ currentDiscountText }}）</text>
        </view>
        <view class="status-strip-right" @tap="goToTopup(null)">
          <text class="topup-link">去储值中心 ›</text>
        </view>
      </view>

      <!-- 快速数据总览条 (由接口配置数据动态计算) -->
      <view class="vip-stat-grid">
        <view class="stat-col">
          <text class="stat-num">{{ statTierCount }} 级</text>
          <text class="stat-lbl">阶梯会籍</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-col">
          <text class="stat-num">最高 {{ statMaxDiscount }}</text>
          <text class="stat-lbl">包车专属折扣</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-col">
          <text class="stat-num">{{ statTopGift }}</text>
          <text class="stat-lbl">顶配专属礼遇</text>
        </view>
      </view>
    </view>

    <!-- 加载中 -->
    <view class="loading-state" v-if="loading">
      <view class="loading-spinner"></view>
      <text class="loading-text">正在同步最新会籍特权配置...</text>
    </view>

    <!-- 2. 会籍等级详解卡片 (后端接口配置动态渲染) -->
    <template v-else>
      <view class="section-title-wrap">
        <text class="section-title">会籍等级特权阶梯</text>
        <text class="section-sub">选择适合您的尊享会籍，日本私享包车每单立省千元</text>
      </view>

      <view class="tier-cards-container">
        <view
          v-for="tier in displayTiers"
          :key="tier.id"
          class="tier-detail-card"
          :class="{
            hot: tier.isHot,
            current: isUserCurrentTier(tier)
          }"
        >
          <!-- 角标 (主流热荐 / 当前会籍) -->
          <view class="hot-corner-badge" v-if="isUserCurrentTier(tier)">当前会籍</view>
          <view class="hot-corner-badge" v-else-if="tier.tag">{{ tier.tag }}</view>

          <!-- 卡片头部：名称、副标与金额 -->
          <view class="card-head">
            <view class="card-title-group">
              <view class="name-with-badge">
                <text class="card-name">{{ tier.name }}</text>
                <text class="hot-inline-tag" v-if="tier.badge">{{ tier.badge }}</text>
              </view>
              <text class="card-tag-sub">{{ tier.subtitle }}</text>
            </view>
            <view class="card-price-box">
              <text class="price-currency">¥</text>
              <text class="price-val">{{ Number(tier.amount).toLocaleString() }}</text>
              <text class="price-type">{{ tier.priceUnit || ' 起' }}</text>
            </view>
          </view>

          <!-- 折扣特权横幅 -->
          <view class="card-discount-bar">
            <text class="discount-label">全单专享包车特权</text>
            <text class="discount-pill" :class="{ 'hot-pill': tier.isHot }">
              {{ tier.discountText }}
            </text>
          </view>

          <!-- 赠送权益/抵扣券说明 -->
          <view class="card-gift-box" v-if="tier.giftText">
            <view class="gift-head">
              <text class="gift-icon-tag">开卡礼</text>
              <text class="gift-main">{{ tier.giftText }}</text>
            </view>
            <text class="gift-desc" v-if="tier.giftDesc">{{ tier.giftDesc }}</text>
          </view>

          <!-- 专属核心权益列表 -->
          <view class="card-features">
            <view
              v-for="(feat, fIdx) in tier.benefits"
              :key="fIdx"
              class="feature-item"
            >
              <text class="check-mark">✓</text>
              <text class="feature-text">{{ feat }}</text>
            </view>
          </view>

          <!-- 卡片操作按钮 -->
          <view class="card-action-row">
            <view class="current-tier-pill" v-if="isUserCurrentTier(tier)">
              <text class="current-tier-text">已享受当前特权</text>
            </view>
            <view
              class="tier-upgrade-btn"
              :class="{ primary: tier.isHot }"
              @tap="goToTopup(tier)"
              v-else
            >
              <text class="upgrade-btn-text">
                {{ userTotalRecharged > 0 ? '升级开通 ›' : '立即开通会籍 ›' }}
              </text>
            </view>
          </view>
        </view>
      </view>

      <!-- 3. 会员五大保障与特权说明 -->
      <view class="section-title-wrap">
        <text class="section-title">会籍五大核心保障</text>
        <text class="section-sub">日系匠心标准 · 尊贵安心随行</text>
      </view>

      <view class="guarantee-grid">
        <view class="guarantee-item">
          <text class="guarantee-num">01</text>
          <text class="guarantee-title">正规绿牌营运资质</text>
          <text class="guarantee-desc">日本国土交通省许可营运车辆，100%全额法定乘客高额商业意外险覆盖。</text>
        </view>
        <view class="guarantee-item">
          <text class="guarantee-num">02</text>
          <text class="guarantee-title">老牌司导无烟车舱</text>
          <text class="guarantee-desc">严选在日驾龄5年以上双语司导，全车深度消毒杀菌、严苛拒绝车内吸烟。</text>
        </view>
        <view class="guarantee-item">
          <text class="guarantee-num">03</text>
          <text class="guarantee-title">全单折抵透明计价</text>
          <text class="guarantee-desc">包车预约价格即为最终结算价，无任何隐形消费，会员折扣实时扣减生效。</text>
        </view>
        <view class="guarantee-item">
          <text class="guarantee-num">04</text>
          <text class="guarantee-title">极简预约专属通道</text>
          <text class="guarantee-desc">会员预约享优先调度与极速出单，行前突发情况由专属在日管家协同改退。</text>
        </view>
      </view>
    </template>

    <!-- 4. 底部常驻操作栏 (防全面屏遮挡) -->
    <view class="bottom-action-bar">
      <view class="action-left" @tap="contactConcierge">
        <image class="concierge-icon" src="/static/icons/concierge.png" mode="aspectFit" />
        <text class="concierge-lbl">咨询管家</text>
      </view>
      <view class="action-btn" @tap="handleBottomAction">
        <text class="btn-text">{{ bottomActionText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onPullDownRefresh } from '@dcloudio/uni-app'
import { walletApi, authApi } from '../../utils/api'

// 视图层使用的会籍档位定义
interface VipDisplayTier {
  id: string
  name: string
  subtitle: string
  amount: number
  priceUnit: string
  discount: number
  discountText: string
  badge?: string
  tag?: string
  isHot?: boolean
  giftText?: string
  giftDesc?: string
  benefits: string[]
}

const loading = ref<boolean>(true)
const wallet = ref<any>({})
const discountTiersFromApi = ref<any[]>([])
const topupTiersFromApi = ref<any[]>([])

// 高端基准预设 (真实对齐后端国交省会员折扣阶梯)
const FALLBACK_TIERS: VipDisplayTier[] = [
  {
    id: 'tier_vip_1000',
    name: '尊享白银卡',
    subtitle: '短途出行优选 · 接送机首选',
    amount: 1000,
    priceUnit: '/永久有效',
    discount: 0.95,
    discountText: '全单 95 折',
    badge: '入门优选',
    tag: '直升白银',
    giftText: '享全单 95 折包车特权',
    giftDesc: '累计充值满 1,000 元即可激活，单单享减免',
    benefits: [
      '东京 / 关西全线包车、接送机通用 95 折',
      '专属中日双语在日管家 1 对 1 贴心服务',
      '日本国交省正规商业绿牌全系品质保障',
    ],
  },
  {
    id: 'tier_vip_5000',
    name: '尊享黄金卡',
    subtitle: '高性价比首选 · 2次包车即回本',
    amount: 5000,
    priceUnit: '/永久有效',
    discount: 0.92,
    discountText: '全单 92 折',
    badge: '性价比首选',
    tag: '主流热荐',
    isHot: true,
    giftText: '享全单 92 折尊贵特惠',
    giftDesc: '累计充值满 5,000 元即可激活，多日行程首选',
    benefits: [
      '全线日租包车及跨城多日行程专属 92 折',
      '优先调度 5 年以上在日金牌双语司导',
      '免费提供 1 组高端儿童安全座椅（需提前预约）',
      '行程突发情况管家紧急优先协调',
    ],
  },
  {
    id: 'tier_vip_10000',
    name: '尊享黑金卡',
    subtitle: '高频商务 / 家庭深度全景定制',
    amount: 10000,
    priceUnit: '/永久有效',
    discount: 0.88,
    discountText: '全单 88 折',
    badge: '尊荣商务',
    tag: '深度定制',
    giftText: '享全单 88 折深度折扣',
    giftDesc: '累计充值满 10,000 元即可激活，大额出行更省心',
    benefits: [
      '所有自选与长途定制路线享受 88 折大额特惠',
      '高星级组长司导优先匹配，熟悉私房秘境',
      '丰田埃尔法 VIP / 雷克萨斯 LM500h 优先派车',
      '支持提前 24 小时无损调整出行时间',
    ],
  },
  {
    id: 'tier_vip_50000',
    name: '极上名流卡',
    subtitle: '企业接待 / 名流私人定制车队',
    amount: 50000,
    priceUnit: '/永久有效',
    discount: 0.80,
    discountText: '全单 8 折',
    badge: '顶级尊崇',
    tag: '年度名流',
    giftText: '享全单 8 折顶级私享特权',
    giftDesc: '累计充值满 50,000 元即可激活，年度最高权益',
    benefits: [
      '顶奢会籍专属全线 8 折底价，年度最高权益',
      '顶配雷克萨斯 LM500h / 丰田世纪专属调度',
      '成田 / 羽田 / 关西机场专属 VIP 快速礼遇通道',
      '专属高级行程定制师全程协助米其林料亭预订',
    ],
  },
]

// 动态融合后端接口数据与前端视图模型 (优先使用后端 discount-tiers 和 tiers 配置)
const displayTiers = computed<VipDisplayTier[]>(() => {
  // 如果后端返回了折扣档位配置
  if (Array.isArray(discountTiersFromApi.value) && discountTiersFromApi.value.length > 0) {
    return discountTiersFromApi.value.map((dt, idx) => {
      const fallback = FALLBACK_TIERS[idx] || FALLBACK_TIERS[FALLBACK_TIERS.length - 1]
      const discountVal = Number(dt.discount) || fallback.discount
      const discText = dt.badge || `${(discountVal * 10).toFixed(1)} 折`
      const minAmount = Number(dt.minRechargeAmount || dt.amount) || fallback.amount

      return {
        id: dt.id || `tier_disc_${idx}`,
        name: dt.name || fallback.name,
        subtitle: dt.description || fallback.subtitle,
        amount: minAmount,
        priceUnit: minAmount >= 1000 ? '/储值生效' : '/永久有效',
        discount: discountVal,
        discountText: discText.includes('折') ? `全单 ${discText}` : `全单 ${discText}折`,
        badge: dt.badge || fallback.badge,
        tag: idx === 1 ? '主流热荐' : (idx === discountTiersFromApi.value.length - 1 ? '年度名流' : (fallback.tag || '')),
        isHot: idx === 1,
        giftText: fallback.giftText,
        giftDesc: fallback.giftDesc,
        benefits: fallback.benefits,
      }
    })
  }

  return FALLBACK_TIERS
})

// 统计聚合计算
const statTierCount = computed(() => displayTiers.value.length || 4)
const statMaxDiscount = computed(() => {
  const minDisc = Math.min(...displayTiers.value.map((t) => t.discount || 1.0))
  return `${(minDisc * 10).toFixed(0)} 折`
})
const statTopGift = computed(() => {
  const top = displayTiers.value[displayTiers.value.length - 1]
  return top?.giftText?.includes('¥') ? top.giftText.match(/¥[\d,]+/)?.[0] || '¥10,000' : '¥10,000'
})

// 用户身份信息
const userTotalRecharged = computed(() => Number(wallet.value?.totalRecharged || 0))
const currentTierName = computed(() => wallet.value?.tierName || '')
const currentDiscountText = computed(() => {
  const r = Number(wallet.value?.discountRate)
  if (!isNaN(r) && r > 0 && r < 1) {
    return `专享 ${(r * 10).toFixed(1)} 折`
  }
  return ''
})

const isUserCurrentTier = (tier: VipDisplayTier) => {
  if (!currentTierName.value) return false
  return currentTierName.value.includes(tier.name.replace(' VIP', ''))
}

// 底部按钮文案
const bottomActionText = computed(() => {
  if (userTotalRecharged.value > 0) {
    return '前往储值中心 · 晋升更高级别'
  }
  return '立即开通会员 · 享出行特权'
})

// 核心数据加载函数：并发拉取后端 wallet、discount-tiers、tiers
const loadVipConfiguration = async () => {
  loading.value = true
  try {
    const user = authApi.getUser()
    const uid = user?.id || user?.username || 'USR-ROOT'

    // 并发读取用户钱包、后端配置的折扣档位与储值档位
    const [wRes, dtRes, tRes] = await Promise.allSettled([
      walletApi.getWallet(uid),
      walletApi.getDiscountTiers(),
      walletApi.getTiers(),
    ])

    if (wRes.status === 'fulfilled' && wRes.value) {
      wallet.value = wRes.value
    }

    if (dtRes.status === 'fulfilled' && Array.isArray(dtRes.value) && dtRes.value.length > 0) {
      discountTiersFromApi.value = dtRes.value
    }

    if (tRes.status === 'fulfilled' && Array.isArray(tRes.value) && tRes.value.length > 0) {
      topupTiersFromApi.value = tRes.value
    }
  } catch (err) {
    console.error('加载 VIP 会籍配置异常:', err)
  } finally {
    loading.value = false
  }
}

const contactConcierge = () => {
  uni.navigateTo({
    url: '/pages/concierge/index',
  })
}

// 跳转到储值中心并预选档位
const goToTopup = (tier?: VipDisplayTier | null) => {
  if (tier) {
    uni.navigateTo({
      url: `/pages/topup/index?amount=${tier.amount}`,
    })
  } else {
    uni.navigateTo({
      url: '/pages/topup/index',
    })
  }
}

const handleBottomAction = () => {
  goToTopup(displayTiers.value[1] || displayTiers.value[0])
}

onMounted(() => {
  loadVipConfiguration()
})

onPullDownRefresh(async () => {
  await loadVipConfiguration()
  uni.stopPullDownRefresh()
})
</script>

<style scoped>
.vip-page-wrap {
  min-height: 100vh;
  background-color: #F8F8F7;
  padding: 16px 16px calc(90px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

/* 1. 顶部奢雅标头卡片 */
.vip-header-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 20px 18px 16px;
  border: 1px solid #ECECEC;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
  margin-bottom: 20px;
}

.vip-header-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.crown-icon {
  width: 14px;
  height: 14px;
}

.badge-text {
  font-size: 11px;
  font-weight: 700;
  color: #8E8E93;
  letter-spacing: 0.8px;
}

.vip-main-title {
  font-size: 18px;
  font-weight: 800;
  color: #111111;
  display: block;
  margin-bottom: 4px;
}

.vip-subtitle {
  font-size: 12px;
  color: #666666;
  line-height: 1.4;
  display: block;
  margin-bottom: 14px;
}

/* 用户当前身份条 */
.user-status-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #111111;
  border-radius: 6px;
  padding: 8px 12px;
  margin-bottom: 14px;
}

.status-strip-left {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.status-prefix {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
}

.status-name {
  font-size: 12px;
  font-weight: 700;
  color: #FFFFFF;
}

.status-discount {
  font-size: 10px;
  color: #FBBF24;
}

.status-strip-right {
  cursor: pointer;
}

.topup-link {
  font-size: 11px;
  color: #FFFFFF;
  font-weight: 600;
}

.vip-stat-grid {
  display: flex;
  align-items: center;
  background: #FAFAFA;
  border-radius: 8px;
  padding: 12px 10px;
  border: 1px solid #F0F0EE;
}

.stat-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-num {
  font-size: 14px;
  font-weight: 800;
  color: #111111;
}

.stat-lbl {
  font-size: 10px;
  color: #8E8E93;
}

.stat-divider {
  width: 1px;
  height: 24px;
  background: #E5E5E5;
}

/* 加载中 */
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

/* 2. 标题区 */
.section-title-wrap {
  margin-bottom: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: 800;
  color: #111111;
  display: block;
}

.section-sub {
  font-size: 11px;
  color: #888888;
  display: block;
  margin-top: 2px;
}

/* 3. 等级卡片容器 */
.tier-cards-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 24px;
}

.tier-detail-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 18px 16px;
  border: 1px solid #EBEBEA;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  position: relative;
  overflow: hidden;
}

.tier-detail-card.hot {
  border: 1.5px solid #111111;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.tier-detail-card.current {
  border: 1.5px solid #10B981;
}

.hot-corner-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #111111;
  color: #FFFFFF;
  font-size: 9px;
  font-weight: 700;
  padding: 3px 10px;
  border-bottom-left-radius: 8px;
  letter-spacing: 0.5px;
}

.tier-detail-card.current .hot-corner-badge {
  background: #10B981;
}

.card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
}

.card-title-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.name-with-badge {
  display: flex;
  align-items: center;
  gap: 6px;
}

.card-name {
  font-size: 16px;
  font-weight: 800;
  color: #111111;
}

.hot-inline-tag {
  background: #111111;
  color: #FFFFFF;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 4px;
}

.card-tag-sub {
  font-size: 11px;
  color: #8E8E93;
}

.card-price-box {
  display: flex;
  align-items: baseline;
  gap: 1px;
}

.price-currency {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.price-val {
  font-size: 20px;
  font-weight: 800;
  color: #111111;
}

.price-type {
  font-size: 10px;
  color: #8E8E93;
}

.card-discount-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #FAFAFA;
  border-radius: 6px;
  padding: 8px 12px;
  margin-bottom: 10px;
  border: 1px solid #F0F0EE;
}

.discount-label {
  font-size: 12px;
  color: #444444;
}

.discount-pill {
  font-size: 13px;
  font-weight: 800;
  color: #111111;
  background: #EFEFEF;
  padding: 1px 8px;
  border-radius: 4px;
}

.discount-pill.hot-pill {
  background: #111111;
  color: #FFFFFF;
}

.card-gift-box {
  background: #FAF8F5;
  border-radius: 6px;
  padding: 8px 10px;
  margin-bottom: 12px;
  border: 1px dashed #E5DEC9;
}

.gift-head {
  display: flex;
  align-items: center;
  gap: 6px;
}

.gift-icon-tag {
  font-size: 9px;
  font-weight: 700;
  color: #926C15;
  background: #FDF3D8;
  padding: 1px 5px;
  border-radius: 3px;
}

.gift-main {
  font-size: 12px;
  font-weight: 700;
  color: #634706;
}

.gift-desc {
  font-size: 10px;
  color: #8A723D;
  margin-top: 3px;
  display: block;
}

.card-features {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.check-mark {
  font-size: 11px;
  font-weight: 700;
  color: #111111;
  line-height: 1.4;
}

.feature-text {
  font-size: 12px;
  color: #444444;
  line-height: 1.4;
}

/* 卡片操作按钮行 */
.card-action-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border-top: 1px solid #F0F0EE;
  padding-top: 10px;
}

.current-tier-pill {
  background: #ECFDF5;
  border: 1px solid #A7F3D0;
  padding: 5px 12px;
  border-radius: 6px;
}

.current-tier-text {
  font-size: 11px;
  font-weight: 600;
  color: #059669;
}

.tier-upgrade-btn {
  background: #F4F4F3;
  border: 1px solid #EBEBEA;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
}

.tier-upgrade-btn.primary {
  background: #111111;
  border-color: #111111;
}

.tier-upgrade-btn.primary .upgrade-btn-text {
  color: #FFFFFF;
}

.upgrade-btn-text {
  font-size: 11px;
  font-weight: 700;
  color: #111111;
}

/* 保障网格 */
.guarantee-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.guarantee-item {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 12px;
  border: 1px solid #ECECEC;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.guarantee-num {
  font-size: 12px;
  font-weight: 800;
  color: #A0A09E;
}

.guarantee-title {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.guarantee-desc {
  font-size: 10px;
  color: #777777;
  line-height: 1.4;
}

/* 4. 底部操作条 (防遮挡) */
.bottom-action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  border-top: 1px solid #ECECEC;
  padding: 10px 16px;
  padding-bottom: calc(10px + constant(safe-area-inset-bottom));
  padding-bottom: calc(10px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
  z-index: 99;
}

.action-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 0 8px;
  cursor: pointer;
}

.concierge-icon {
  width: 20px;
  height: 20px;
}

.concierge-lbl {
  font-size: 10px;
  color: #555555;
}

.action-btn {
  flex: 1;
  background: #111111;
  border-radius: 8px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.btn-text {
  font-size: 13px;
  font-weight: 700;
  color: #FFFFFF;
}
</style>
