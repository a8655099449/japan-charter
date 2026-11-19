<template>
  <view class="zen-detail-page">
    <scroll-view scroll-y class="detail-scroll">
      <!-- 1. 顶部相册轮播 -->
      <view class="swiper-wrap">
        <swiper class="gallery-swiper" indicator-dots autoplay :interval="4000" indicator-active-color="#111111" indicator-color="rgba(0,0,0,0.2)">
          <swiper-item v-for="(img, idx) in galleryImages" :key="idx">
            <image class="swiper-img" :src="img" mode="aspectFill" />
          </swiper-item>
        </swiper>
        <view class="swiper-city-badge">{{ product.destinationCity || '日本本岛' }}</view>
      </view>

      <!-- 加载中与空状态 -->
      <view class="state-container" v-if="loading">
        <view class="loading-spinner"></view>
        <text class="state-text">路线数据加载中...</text>
      </view>
      <view class="state-container" v-else-if="!product.id">
        <text class="state-title">未查询到该路线信息</text>
        <text class="state-sub">可能该路线已下架或链接参数不正确</text>
        <view class="state-btn" @tap="goHome">
          <text class="state-btn-text">返回精选路线</text>
        </view>
      </view>

      <view class="detail-content" v-else>
        <!-- 2. 标题与核心信息 -->
        <view class="title-section">
          <view class="tag-row">
            <text class="tag-pill dark">日本国交省正规绿牌</text>
            <text class="tag-pill">{{ product.departureCity }}</text>
            <text class="tag-pill">日租 10小时包车</text>
          </view>
          <text class="product-title">{{ product.title }}</text>
          <text class="product-sub">{{ product.subTitle }}</text>

          <!-- 价格栏 -->
          <view class="price-banner">
            <view class="price-left">
              <view class="price-row">
                <text class="price-currency">¥</text>
                <text class="price-main">{{ Number(hasUserDiscount ? Math.round(product.originalPrice * userDiscountRate) : (product.memberPrice || product.originalPrice)).toLocaleString() }}</text>
                <text class="vip-tag" v-if="hasUserDiscount">{{ userDiscountText }}</text>
              </view>
              <text class="price-del" v-if="hasUserDiscount">官方标准资费 ¥{{ Number(product.originalPrice).toLocaleString() }}</text>
              <text class="price-del" v-else>官方标准原价（充值可享会员折上折）</text>
            </view>
            <view class="save-tip-box" v-if="hasUserDiscount">
              <text class="save-text">充值会员立省</text>
              <text class="save-num">¥{{ Number(product.originalPrice - Math.round(product.originalPrice * userDiscountRate)).toLocaleString() }}</text>
            </view>
            <view class="save-tip-box" v-else>
              <text class="save-text">全日尊享</text>
              <text class="save-num">绿牌品质保障</text>
            </view>
          </view>
        </view>

        <!-- 3. 车型规格与车内礼遇 -->
        <view class="card-box">
          <text class="card-title">车型规格与尊贵礼遇</text>
          <view class="specs-grid">
            <view class="spec-item">
              <text class="spec-k">指定车型</text>
              <text class="spec-v">{{ (product.vehicleModels || ['丰田埃尔法7座']).join(' / ') }}</text>
            </view>
            <view class="spec-item">
              <text class="spec-k">建议载客</text>
              <text class="spec-v">最多 {{ product.maxPassengers || 6 }} 位贵宾</text>
            </view>
            <view class="spec-item">
              <text class="spec-k">行李容纳</text>
              <text class="spec-v">{{ product.maxLuggages || 4 }} 件 28 寸行李箱</text>
            </view>
            <view class="spec-item">
              <text class="spec-k">超时费用</text>
              <text class="spec-v">¥{{ product.overtimeRate || 260 }} / 小时</text>
            </view>
          </view>

          <view class="amenities-row">
            <text v-for="(am, aIdx) in (product.amenities || [])" :key="aIdx" class="am-pill">
              ✔ {{ am }}
            </text>
          </view>
        </view>

        <!-- 4. 路线亮点 -->
        <view class="card-box" v-if="product.highlights && product.highlights.length > 0">
          <text class="card-title">行程核心亮点</text>
          <view class="highlights-list">
            <view v-for="(hl, hIdx) in product.highlights" :key="hIdx" class="hl-item">
              <text class="hl-dot">◆</text>
              <text class="hl-text">{{ hl }}</text>
            </view>
          </view>
        </view>

        <!-- 5. 详细日程时间轴 -->
        <view class="card-box" v-if="product.itinerary && product.itinerary.length > 0">
          <text class="card-title">参考行程安排</text>
          <view class="timeline-wrap">
            <view v-for="(step, sIdx) in product.itinerary" :key="sIdx" class="timeline-node">
              <view class="node-time-col">
                <text class="node-time">{{ step.time }}</text>
                <view class="node-line" v-if="sIdx < product.itinerary.length - 1"></view>
              </view>
              <view class="node-content">
                <text class="node-title">{{ step.title }}</text>
                <text class="node-desc">{{ step.desc }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 6. 费用包含与退改政策 -->
        <view class="card-box">
          <text class="card-title">费用说明与退改政策</text>
          <view class="cost-block">
            <text class="cost-subtitle">【费用包含】</text>
            <text v-for="(inc, iIdx) in (product.priceIncluded || [])" :key="iIdx" class="cost-item">
              · {{ inc }}
            </text>
          </view>
          <view class="cost-block">
            <text class="cost-subtitle">【费用不含】</text>
            <text v-for="(exc, eIdx) in (product.priceExcluded || [])" :key="eIdx" class="cost-item">
              · {{ exc }}
            </text>
          </view>
          <view class="cost-block">
            <text class="cost-subtitle">【退改政策】</text>
            <text class="cost-item">{{ product.cancelPolicy || '出发前48小时免费取消全额退款；出发前24小时内取消退款50%。' }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部常驻预订栏 -->
    <view class="detail-bottom-bar">
      <view class="bar-concierge-btn" @tap="openConcierge">
        <image class="bar-concierge-icon" :src="linearConcierge" mode="aspectFit" />
        <text class="btn-label">专属管家</text>
      </view>
      <view class="bar-book-btn" @tap="handleBook">
        <text class="book-btn-text">立即预约包车{{ displayBookPrice }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { productsApi, walletApi, authApi } from '../../utils/api'

const productId = ref<string>('')
const product = ref<any>({})
const wallet = ref<any>({})
const loading = ref<boolean>(true)
const userDiscountRate = computed(() => {
  const r = Number(wallet.value?.discountRate)
  return !isNaN(r) && r > 0 && r < 1 ? r : 1.0
})
const hasUserDiscount = computed(() => userDiscountRate.value < 1.0)
const userDiscountText = computed(() => wallet.value?.discountText || `${(userDiscountRate.value * 10).toFixed(1)}折`)

// 底部按钮价格防呆与容错，杜绝 ¥NaN，并支持会员折后价联动
const displayBookPrice = computed(() => {
  const rawPrice = product.value?.memberPrice || product.value?.originalPrice
  const num = Number(rawPrice)
  if (rawPrice !== undefined && rawPrice !== null && !isNaN(num) && num > 0) {
    if (hasUserDiscount.value) {
      const discounted = Math.round(Number(product.value?.originalPrice || num) * userDiscountRate.value)
      return ` · ¥${discounted.toLocaleString()}`
    }
    return ` · ¥${num.toLocaleString()}`
  }
  return ''
})


const linearConcierge = '/static/icons/concierge.png'

const galleryImages = computed(() => {
  if (Array.isArray(product.value.images) && product.value.images.length > 0) {
    return product.value.images
  }
  return product.value.coverImage ? [product.value.coverImage] : []
})

onLoad(async (query: any) => {
  loading.value = true
  try {
    const u = authApi.getUser()
    const uid = u?.id || u?.username || 'USR-ROOT'
    const w = await walletApi.getWallet(uid)
    if (w) wallet.value = w
  } catch (e) {}

  if (query?.id) {
    productId.value = query.id
    try {
      const res = await productsApi.getProductById(query.id)
      if (res) {
        product.value = res
      }
    } catch (err) {
      console.error('获取线路详情失败:', err)
    } finally {
      loading.value = false
    }
  } else {
    loading.value = false
  }
})

const openConcierge = () => {
  uni.navigateTo({ url: '/pages/concierge/index' })
}

const handleBook = () => {
  if (!product.value?.id) {
    uni.showToast({
      title: '路线信息尚未加载完成',
      icon: 'none'
    })
    return
  }
  uni.navigateTo({ url: `/pages/booking/index?id=${product.value.id}` })
}

const goHome = () => {
  uni.reLaunch({ url: '/pages/index/index' })
}
</script>

<style scoped>
.zen-detail-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #FFFFFF;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.detail-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
}

.swiper-wrap {
  position: relative;
  width: 100%;
  height: 240px;
  background: #111111;
}

.gallery-swiper {
  width: 100%;
  height: 100%;
}

.swiper-img {
  width: 100%;
  height: 100%;
}

.swiper-city-badge {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: rgba(17, 17, 17, 0.85);
  color: #FFFFFF;
  font-size: 11px;
  padding: 3px 9px;
  border-radius: 4px;
}

.detail-content {
  padding: 16px 16px calc(90px + constant(safe-area-inset-bottom));
  padding-bottom: calc(90px + constant(safe-area-inset-bottom));
  padding-bottom: calc(90px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.title-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-bottom: 1px solid #EBEBEA;
  padding-bottom: 16px;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-pill {
  font-size: 10px;
  color: #555555;
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  padding: 2px 7px;
  border-radius: 4px;
}

.tag-pill.dark {
  background: #111111;
  color: #FFFFFF;
  border-color: #111111;
}

.product-title {
  font-size: 17px;
  font-weight: 700;
  line-height: 1.4;
  color: #111111;
  margin-top: 4px;
}

.product-sub {
  font-size: 12px;
  color: #666666;
}

.price-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding: 12px;
  background: #FAFAFA;
  border: 1px solid #EBEBEA;
  border-radius: 8px;
}

.price-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.price-currency {
  font-size: 14px;
  font-weight: 700;
}

.price-main {
  font-size: 22px;
  font-weight: 800;
  color: #111111;
}

.vip-tag {
  font-size: 10px;
  background: #111111;
  color: #FFFFFF;
  padding: 1px 6px;
  border-radius: 3px;
  margin-left: 5px;
}

.price-del {
  font-size: 11px;
  color: #999999;
  text-decoration: line-through;
}

.save-tip-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.save-text {
  font-size: 10px;
  color: #888888;
}

.save-num {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.card-box {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-title {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
  border-left: 3px solid #111111;
  padding-left: 8px;
}

.specs-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.spec-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: #F8F8F7;
  padding: 8px;
  border-radius: 6px;
}

.spec-k {
  font-size: 10px;
  color: #888888;
}

.spec-v {
  font-size: 11px;
  font-weight: 600;
  color: #222222;
}

.amenities-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.am-pill {
  font-size: 10px;
  background: #FAFAFA;
  border: 1px solid #EBEBEA;
  padding: 3px 8px;
  border-radius: 4px;
  color: #444444;
}

.highlights-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hl-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.hl-dot {
  font-size: 10px;
  color: #111111;
  margin-top: 2px;
}

.hl-text {
  font-size: 12px;
  color: #333333;
  line-height: 1.4;
}

.timeline-wrap {
  display: flex;
  flex-direction: column;
  margin-top: 4px;
}

.timeline-node {
  display: flex;
  gap: 12px;
}

.node-time-col {
  width: 52px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.node-time {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.node-line {
  flex: 1;
  width: 1px;
  background: #EBEBEA;
  margin: 6px 0;
  min-height: 30px;
}

.node-content {
  flex: 1;
  padding-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.node-title {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.node-desc {
  font-size: 11px;
  color: #666666;
  line-height: 1.45;
}

.cost-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cost-subtitle {
  font-size: 11px;
  font-weight: 700;
  color: #111111;
}

.cost-item {
  font-size: 11px;
  color: #555555;
  line-height: 1.5;
}

.detail-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  border-top: 1px solid #EBEBEA;
  display: flex;
  align-items: center;
  padding: 10px 16px;
  padding-bottom: calc(10px + constant(safe-area-inset-bottom));
  padding-bottom: calc(10px + env(safe-area-inset-bottom));
  gap: 12px;
  box-sizing: border-box;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.05);
  z-index: 99;
}

.bar-concierge-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 60px;
  cursor: pointer;
}

.bar-concierge-icon {
  width: 20px;
  height: 20px;
  margin-bottom: 2px;
}

.btn-label {
  font-size: 10px;
  color: #555555;
}

.bar-book-btn {
  flex: 1;
  height: 42px;
  background: #111111;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.book-btn-text {
  font-size: 13px;
  font-weight: 700;
  color: #FFFFFF;
}

.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  gap: 12px;
}

.loading-spinner {
  width: 28px;
  height: 28px;
  border: 2px solid #E5E5E5;
  border-top-color: #111111;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.state-title {
  font-size: 16px;
  font-weight: 700;
  color: #111111;
}

.state-sub {
  font-size: 12px;
  color: #888888;
}

.state-text {
  font-size: 13px;
  color: #666666;
}

.state-btn {
  margin-top: 8px;
  padding: 8px 20px;
  background: #111111;
  border-radius: 6px;
}

.state-btn-text {
  font-size: 13px;
  color: #FFFFFF;
  font-weight: 600;
}
</style>
