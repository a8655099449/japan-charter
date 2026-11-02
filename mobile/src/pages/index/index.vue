<template>
  <view class="zen-page-container">
    <!-- 顶部状态栏与品牌 Header -->
    <view class="brand-header">
      <view class="brand-meta">
        <text class="brand-sub">{{ config.brandSub || 'NAGIO VIP PRIVATE FLEET' }}</text>
        <view class="brand-title-row">
          <view class="brand-title-left">
            <image class="brand-logo-img" :src="brandLogo" mode="aspectFit" />
            <text class="brand-title">{{ config.brandTitle || 'NAGIO · 私享专车' }}</text>
          </view>
          <view class="concierge-status-pill" @tap="openConcierge">
            <view class="status-pulse-dot"></view>
            <text class="status-text">管家在线</text>
          </view>
        </view>
      </view>

      <!-- 绿牌营运合规资质条 -->
      <view class="qualification-bar" @tap="showNoticeModal = true">
        <text class="green-dot"></text>
        <text class="qual-text">{{ config.qualificationTag || '日本正规国交省绿牌营运车队 · 全车配备法定高额商业险' }}</text>
        <text class="qual-arrow">›</text>
      </view>
    </view>

    <!-- 主滚动区域 -->
    <scroll-view scroll-y class="main-scroll" refresher-enabled :refresher-triggered="isRefreshing" @refresherrefresh="onRefresh">
      <view class="content-body">
        <!-- 1. 品牌实景宣传视频 / 官方车队大片 -->
        <view class="brand-hero-card" v-if="config.videoCover" @tap="handlePlayVideo">
          <image class="hero-cover-img" :src="config.videoCover" mode="aspectFill" />
          <view class="hero-overlay">
            <view class="play-btn-circle">
              <view class="play-triangle"></view>
            </view>
            <view class="hero-text-box">
              <view class="hero-badge">
                <text class="badge-dot"></text>
                <text class="badge-text">官方车队实录 · {{ config.videoDuration || '01:28' }}</text>
              </view>
              <text class="hero-headline">{{ config.videoTitle || '【官方】正规绿牌营运车队实景视频' }}</text>
              <text class="hero-subtext">{{ config.videoSub || '丰田埃尔法 / 海狮 VIP 商务车实拍 · 拒绝非法白牌' }}</text>
            </view>
          </view>
        </view>

        <!-- 2. 会员体系尊享专区 (浅色日系极简黑白色调原型) -->
        <view class="vip-tier-banner" @tap="showVipModal = true">
          <view class="vip-banner-head">
            <view class="vip-banner-title-box">
              <view class="vip-crown-badge">
                <image class="linear-crown-icon" :src="linearCrown" mode="aspectFit" style="width: 14px; height: 14px;" />
                <text class="vip-badge-label">NAGIO VIP CLUB</text>
              </view>
              <text class="vip-banner-main-title">创専 · VIP 尊享会籍体系</text>
            </view>
            <view class="vip-banner-more">
              <text class="more-text">查看全景权益</text>
              <text class="more-arrow">›</text>
            </view>
          </view>

          <!-- 四大等级横滑卡片 -->
          <scroll-view scroll-x class="vip-tier-scroll" :show-scrollbar="false">
            <view class="vip-tier-list">
              <!-- 银卡 -->
              <view class="vip-tier-card">
                <view class="tier-card-top">
                  <text class="tier-card-name">银卡会员</text>
                  <text class="tier-card-price">¥399</text>
                </view>
                <view class="tier-card-discount">全单专享 <text class="highlight">95折</text></view>
                <view class="tier-card-coupon">送 ¥400 抵扣券 (满800可用)</view>
                <view class="tier-card-suit">适合：偶尔短途、接送机</view>
              </view>

              <!-- 金卡 (主流推荐) -->
              <view class="vip-tier-card hot">
                <view class="tier-card-top">
                  <view class="tier-name-box">
                    <text class="tier-card-name">金卡会员</text>
                    <text class="hot-badge-pill">推荐</text>
                  </view>
                  <text class="tier-card-price">¥699</text>
                </view>
                <view class="tier-card-discount">全单专享 <text class="highlight">9折</text></view>
                <view class="tier-card-coupon">送 ¥700 抵扣券 (满2000可用)</view>
                <view class="tier-card-suit">适合：2次以上用车首选</view>
              </view>

              <!-- 钻卡 -->
              <view class="vip-tier-card">
                <view class="tier-card-top">
                  <text class="tier-card-name">钻卡会员</text>
                  <text class="tier-card-price">¥1,999</text>
                </view>
                <view class="tier-card-discount">全单专享 <text class="highlight">85折</text></view>
                <view class="tier-card-coupon">送 ¥2,000 抵扣券 (满3000可用)</view>
                <view class="tier-card-suit">适合：高频、家庭、多次包车</view>
              </view>

              <!-- 黑卡 -->
              <view class="vip-tier-card">
                <view class="tier-card-top">
                  <text class="tier-card-name">黑金卡会员</text>
                  <text class="tier-card-price">¥9,999</text>
                </view>
                <view class="tier-card-discount">全单专享 <text class="highlight">8折</text></view>
                <view class="tier-card-coupon">送 ¥10,000 券 (10张¥1000)</view>
                <view class="tier-card-suit">适合：企业、高净值、年消费大</view>
              </view>
            </view>
          </scroll-view>
        </view>

        <!-- 3. 金牌在日司导专区 (横向滑动) -->
        <view class="section-container" v-if="drivers.length > 0">
          <view class="section-header">
            <view class="section-title-box">
              <text class="section-title">金牌在日司导</text>
              <text class="section-sub">严选5年以上在日驾龄 · 中日双语熟稔</text>
            </view>
          </view>

          <scroll-view scroll-x class="driver-scroll" :show-scrollbar="false">
            <view class="driver-list">
              <view
                v-for="drv in drivers"
                :key="drv.id"
                class="driver-card"
                @tap="handleSelectDriver(drv)"
              >
                <view class="driver-thumb-box">
                  <image class="driver-avatar-img" :src="drv.avatar" mode="aspectFill" />
                  <view class="driver-exp-tag">在日 {{ drv.drivingYears }} 年</view>
                </view>
                <view class="driver-meta">
                  <view class="driver-name-row">
                    <text class="driver-name">{{ drv.name }}</text>
                    <text class="driver-rating">★ {{ drv.rating.toFixed(1) }}</text>
                  </view>
                  <text class="driver-title-text">{{ drv.title }}</text>
                  <view class="driver-tags-row">
                    <text
                      v-for="(tag, tIdx) in (drv.specialtyTags || []).slice(0, 2)"
                      :key="tIdx"
                      class="driver-mini-tag"
                    >
                      {{ tag }}
                    </text>
                  </view>
                  <view class="btn-designate">
                    <text class="btn-designate-text">预约指定司导</text>
                  </view>
                </view>
              </view>
            </view>
          </scroll-view>
        </view>

        <!-- 4. 城市分类滑动标签栏 (已移动至金牌司导下方，紧挨路线列表) -->
        <scroll-view scroll-x class="category-scroll" :show-scrollbar="false">
          <view class="category-list">
            <view
              v-for="cat in categories"
              :key="cat.id"
              class="cat-chip"
              :class="{ active: activeCategory === cat.code }"
              @tap="selectCategory(cat.code)"
            >
              <text class="cat-chip-text">{{ cat.name }}</text>
            </view>
          </view>
        </scroll-view>

        <!-- 5. 经典包车货架商品卡片列表 -->
        <view class="section-container">
          <view class="section-header">
            <view class="section-title-box">
              <text class="section-title">经典包车随行</text>
              <text class="section-sub">10小时日租 · 专属路线 · 纯玩无购物</text>
            </view>
            <text class="routes-count-tag">共 {{ filteredProducts.length }} 条精选路线</text>
          </view>

          <!-- 路线卡片列表 -->
          <view class="products-grid">
            <view
              v-for="prd in filteredProducts"
              :key="prd.id"
              class="route-card"
              @tap="goToDetail(prd.id)"
            >
              <!-- 16:9 封面主图 (大图透光净面留白，移除遮挡视线的深黑大标签) -->
              <view class="route-cover-wrap">
                <image class="route-cover-img" :src="prd.coverImage" mode="aspectFill" />
                <view class="cover-badge-city">{{ prd.destinationCity }}</view>
              </view>

              <!-- 路线文字信息 -->
              <view class="route-body">
                <text class="route-title">{{ prd.title }}</text>
                <text class="route-subtitle">{{ prd.subTitle }}</text>

                <!-- 核心精简亮点 (最多2个，留白透气) -->
                <view class="route-tags-row" v-if="prd.highlights && prd.highlights.length">
                  <text
                    v-for="(hl, hIdx) in prd.highlights.slice(0, 2)"
                    :key="hIdx"
                    class="route-hl-tag"
                  >
                    {{ hl }}
                  </text>
                </view>

                <!-- 价格条与预订按钮 -->
                <view class="route-price-bar">
                  <view class="price-left">
                    <view class="member-price-row">
                      <text class="member-label">包车日租</text>
                      <text class="currency-symbol">¥</text>
                      <text class="price-val">{{ Number(hasUserDiscount ? Math.round(prd.originalPrice * userDiscountRate) : prd.originalPrice).toLocaleString() }}</text>
                      <text class="vip-discount-tag" v-if="hasUserDiscount">{{ userDiscountText }}</text>
                    </view>
                    <text class="original-price-del" v-if="hasUserDiscount">标准资费 ¥{{ Number(prd.originalPrice).toLocaleString() }}</text>
                    <text class="original-price-del" v-else>正规商业资质 · 10小时日租</text>
                  </view>
                  <view class="btn-book-action" @tap.stop="goToBooking(prd.id)">
                    <text class="btn-book-text">立即预订</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 底部安全与合规声明 -->
        <view class="bottom-trust-box">
          <text class="trust-title">NAGIO VIP · 私享定制专车</text>
          <text class="trust-desc">日本国土交通省正规绿牌营运资质 · 100%全额商业保险覆盖</text>
          <text class="trust-copy">© 2026 NAGIO VIP All Rights Reserved.</text>
        </view>
      </view>
    </scroll-view>

    <!-- 会员体系全景权益原型展示弹窗 (浅色黑白极简风格) -->
    <view class="zen-modal-mask" v-if="showVipModal" @tap.self="showVipModal = false">
      <view class="zen-modal-card vip-system-modal">
        <view class="vip-modal-head">
          <view class="modal-head-title-row">
            <image class="linear-crown-icon" :src="linearCrown" mode="aspectFit" style="width: 16px; height: 16px;" />
            <text class="vip-modal-title">创専 · VIP 全景会籍体系</text>
          </view>
          <view class="vip-modal-close" @tap="showVipModal = false">✕</view>
        </view>
        <text class="vip-modal-sub">开卡立享全单折扣与大额礼遇抵扣券 · 权益长期有效</text>

        <view class="vip-matrix-list">
          <!-- 银卡 -->
          <view class="matrix-card">
            <view class="matrix-row-1">
              <text class="matrix-name">银卡会员</text>
              <text class="matrix-fee">开卡费 ¥399</text>
              <text class="matrix-discount">95折</text>
            </view>
            <view class="matrix-gift"><text class="gift-tag">开卡礼</text> 送 400 元抵扣券 (满800可用)</view>
            <view class="matrix-suit">适合人群：偶尔短途、接送机出行</view>
          </view>

          <!-- 金卡 (热荐) -->
          <view class="matrix-card hot">
            <view class="matrix-row-1">
              <view class="matrix-name-box">
                <text class="matrix-name">金卡会员</text>
                <text class="matrix-hot-pill">主流推荐</text>
              </view>
              <text class="matrix-fee">开卡费 ¥699</text>
              <text class="matrix-discount bold">9折</text>
            </view>
            <view class="matrix-gift"><text class="gift-tag">开卡礼</text> 送 700 元抵扣券 (满2000可用)</view>
            <view class="matrix-suit">适合人群：主流热荐，2次以上用车即回本</view>
          </view>

          <!-- 钻卡 -->
          <view class="matrix-card">
            <view class="matrix-row-1">
              <text class="matrix-name">钻卡会员</text>
              <text class="matrix-fee">开卡费 ¥1,999</text>
              <text class="matrix-discount bold">85折</text>
            </view>
            <view class="matrix-gift"><text class="gift-tag">开卡礼</text> 送 2,000 元抵扣券 (满3000可用)</view>
            <view class="matrix-suit">适合人群：高频出行、家庭游、多次包车</view>
          </view>

          <!-- 黑卡 -->
          <view class="matrix-card">
            <view class="matrix-row-1">
              <text class="matrix-name">黑金卡会员</text>
              <text class="matrix-fee">开卡费 ¥9,999</text>
              <text class="matrix-discount extreme">8折</text>
            </view>
            <view class="matrix-gift"><text class="gift-tag">开卡礼</text> 送 10,000 元券包 (分10张¥1000，每次满3000抵1000)</view>
            <view class="matrix-suit">适合人群：企业接待、高净值名流、年度大额消费</view>
          </view>
        </view>

        <view class="vip-modal-footer">
          <button class="btn-vip-confirm" @tap="showVipModal = false">我知道了</button>
        </view>
      </view>
    </view>

    <!-- 悬浮专属管家快捷入口 -->
    <view class="floating-concierge" @tap="openConcierge">
      <view class="concierge-bubble">
        <text class="bubble-dot"></text>
        <text class="bubble-text">专属管家</text>
      </view>
    </view>

    <!-- 资质与品质弹窗 -->
    <view class="zen-modal-mask" v-if="showNoticeModal" @tap="showNoticeModal = false">
      <view class="zen-modal-card" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">{{ config.popupNoticeTitle || '日本国交省许可绿牌车队 · 品质保证' }}</text>
          <view class="modal-close" @tap="showNoticeModal = false">✕</view>
        </view>
        <scroll-view scroll-y class="modal-body-scroll">
          <text class="modal-body-text">{{ config.popupNoticeContent }}</text>
          <view class="modal-cert-highlight">
            <text class="cert-item">✔ 日本国土交通省正式核发营运资质 (绿牌)</text>
            <text class="cert-item">✔ 全车配备法定高额乘客座席意外保险</text>
            <text class="cert-item">✔ 全员在日驾龄5年以上，拒绝任何非法白牌黑车</text>
            <text class="cert-item">✔ 深度车舱无烟消毒、天然矿泉水与车载Wi-Fi</text>
          </view>
        </scroll-view>
        <view class="modal-btn-confirm" @tap="showNoticeModal = false">
          <text class="modal-btn-text">我知道了</text>
        </view>
      </view>
    </view>

    <!-- 视频全屏播放弹窗 -->
    <view class="video-modal-mask" v-if="showVideoModal" @tap="showVideoModal = false">
      <view class="video-player-wrap" @tap.stop>
        <video
          id="brandVideoPlayer"
          class="full-video-player"
          :src="config.videoUrl"
          autoplay
          controls
        ></video>
        <view class="video-close-btn" @tap="showVideoModal = false">
          <text class="video-close-text">✕ 关闭播放</text>
        </view>
      </view>
    </view>


  </view>
</template>

<script setup lang="ts">
const brandLogo = '/static/logo.png'
const linearCrown = '/static/icons/crown-black.svg'
import { ref, computed, onMounted } from 'vue'
import { onPullDownRefresh } from '@dcloudio/uni-app'
import { marketingApi, productsApi } from '../../utils/api'
// native tabBar used

// 响应式状态
const config = ref<any>({})
const categories = ref<any[]>([
  { id: 'CAT-ALL', name: '全部', code: 'all' },
  { id: 'CAT-FUJI', name: '富士山·箱根', code: 'fuji' },
  { id: 'CAT-KANSAI', name: '京都·奈良', code: 'kansai' },
  { id: 'CAT-AIRPORT', name: '东京·接送机', code: 'airport' },
  { id: 'CAT-HOKKAIDO', name: '北海道', code: 'hokkaido' },
])
const drivers = ref<any[]>([])
const products = ref<any[]>([])
const activeCategory = ref<string>('all')

const isRefreshing = ref<boolean>(false)
const showNoticeModal = ref<boolean>(false)
const showVipModal = ref<boolean>(false)
const showVideoModal = ref<boolean>(false)

// 过滤后的产品列表
const filteredProducts = computed(() => {
  if (!activeCategory.value || activeCategory.value === 'all') {
    return products.value
  }
  return products.value.filter((p) => {
    return Array.isArray(p.categoryCodes) && p.categoryCodes.includes(activeCategory.value)
  })
})

// 加载全部真实接口数据
const loadAllData = async () => {
  try {
    const [cfgRes, catRes, drvRes, prdRes] = await Promise.all([
      marketingApi.getConfig(),
      marketingApi.getCategories(),
      marketingApi.getDrivers(true),
      productsApi.getProducts({ status: 'active' }),
    ])

    if (cfgRes) config.value = cfgRes
    if (catRes && Array.isArray(catRes)) {
      categories.value = catRes.filter((c) => c.isEnabled)
    }
    if (drvRes && Array.isArray(drvRes)) {
      drivers.value = drvRes
    }
    if (prdRes && Array.isArray(prdRes)) {
      products.value = prdRes
    }
  } catch (error) {
    console.error('加载首页数据失败:', error)
  }
}

// 下拉刷新
const onRefresh = async () => {
  isRefreshing.value = true
  await loadAllData()
  isRefreshing.value = false
  uni.stopPullDownRefresh()
}

onPullDownRefresh(async () => {
  await loadAllData()
  uni.stopPullDownRefresh()
})

onMounted(() => {
  loadAllData()
})

// 交互操作
const selectCategory = (code: string) => {
  activeCategory.value = code
}

const handlePlayVideo = () => {
  if (config.value.videoUrl) {
    showVideoModal.value = true
  } else {
    showNoticeModal.value = true
  }
}

const handleSelectDriver = (driver: any) => {
  uni.navigateTo({
    url: `/pages/booking/index?driverId=${driver.id}&driverName=${encodeURIComponent(driver.name)}`,
  })
}

const goToDetail = (productId: string) => {
  uni.navigateTo({
    url: `/pages/detail/index?id=${productId}`,
  })
}

const goToBooking = (productId: string) => {
  uni.navigateTo({
    url: `/pages/booking/index?id=${productId}`,
  })
}

const openConcierge = () => {
  uni.navigateTo({
    url: '/pages/concierge/index',
  })
}
</script>

<style scoped>
/* ================= 视觉变量规范：纯白线条框架 (黑字白底 素雅极简风) ================= */
.zen-page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #FFFFFF;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  box-sizing: border-box;
}

/* 顶部品牌导航 */
.brand-header {
  padding: 12px 18px 10px;
  background: #FFFFFF;
  border-bottom: 1px solid #EBEBEA;
  flex-shrink: 0;
}

.brand-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-sub {
  font-size: 10px;
  font-weight: 600;
  color: #888888;
  letter-spacing: 1.5px;
}

.brand-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand-title-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand-logo-img {
  width: 26px;
  height: 26px;
  border-radius: 6px;
}

.brand-title {
  font-size: 19px;
  font-weight: 700;
  color: #111111;
  letter-spacing: 0.5px;
}

.concierge-status-pill {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border: 1px solid #EBEBEA;
  border-radius: 20px;
  background: #FAFAFA;
}

.status-pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10B981;
}

.status-text {
  font-size: 11px;
  color: #333333;
  font-weight: 500;
}

/* 资质横条 */
.qualification-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 6px 10px;
  background: #F8F8F7;
  border-radius: 6px;
  cursor: pointer;
}

.green-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #111111;
  flex-shrink: 0;
}

.qual-text {
  flex: 1;
  font-size: 11px;
  color: #444444;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qual-arrow {
  font-size: 14px;
  color: #888888;
}

/* 主滚动区域 */
.main-scroll {
  flex: 1;
  height: 0;
}

.content-body {
  padding: 16px 16px 90px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 1. 宣传视频卡片 */
.brand-hero-card {
  position: relative;
  width: 100%;
  height: 180px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #EBEBEA;
  background: #111111;
}

.hero-cover-img {
  width: 100%;
  height: 100%;
  opacity: 0.85;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.75) 0%, rgba(0, 0, 0, 0.2) 60%, transparent 100%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 14px;
}

.play-btn-circle {
  align-self: center;
  margin-top: 24px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.play-triangle {
  width: 0;
  height: 0;
  border-top: 7px solid transparent;
  border-bottom: 7px solid transparent;
  border-left: 11px solid #111111;
  margin-left: 3px;
}

.hero-text-box {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  padding: 2px 7px;
  border-radius: 4px;
  align-self: flex-start;
  margin-bottom: 2px;
}

.badge-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #FFF;
}

.badge-text {
  font-size: 10px;
  color: #FFF;
  font-weight: 500;
}

.hero-headline {
  font-size: 14px;
  font-weight: 700;
  color: #FFFFFF;
}

.hero-subtext {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.8);
}

/* 2. 分类标签滚动 */
.category-scroll {
  width: 100%;
  white-space: nowrap;
}

.category-list {
  display: inline-flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: 8px;
  padding: 2px 0;
}

.cat-chip {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  padding: 6px 14px;
  border-radius: 20px;
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  transition: all 0.2s ease;
}

.cat-chip.active {
  background: #111111;
  border-color: #111111;
}

.cat-chip-text {
  font-size: 13px;
  font-weight: 500;
  color: #555555;
  white-space: nowrap;
  line-height: 1.2;
}

.cat-chip.active .cat-chip-text {
  color: #FFFFFF;
  font-weight: 600;
}

/* 3. 金牌司导卡片滚动 */
.section-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.section-title-box {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #111111;
}

.section-sub {
  font-size: 11px;
  color: #888888;
}

.routes-count-tag {
  font-size: 11px;
  color: #888888;
}

.driver-scroll {
  width: 100%;
  white-space: nowrap;
}

.driver-list {
  display: inline-flex;
  gap: 12px;
  padding-bottom: 4px;
}

.driver-card {
  width: 168px;
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 10px;
  overflow: hidden;
  display: inline-flex;
  flex-direction: column;
  vertical-align: top;
}

.driver-thumb-box {
  position: relative;
  width: 100%;
  height: 120px;
  background: #F3F4F6;
}

.driver-avatar-img {
  width: 100%;
  height: 100%;
}

.driver-exp-tag {
  position: absolute;
  bottom: 6px;
  right: 6px;
  background: rgba(17, 17, 17, 0.85);
  color: #FFF;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
}

.driver-meta {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.driver-name-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.driver-name {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.driver-rating {
  font-size: 11px;
  font-weight: 700;
  color: #111111;
}

.driver-title-text {
  font-size: 10px;
  color: #666666;
  white-space: normal;
  line-height: 1.3;
  height: 26px;
  overflow: hidden;
}

.driver-tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 2px 0 6px;
}

.driver-mini-tag {
  font-size: 9px;
  color: #444444;
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  padding: 1px 5px;
  border-radius: 3px;
}

.btn-designate {
  width: 100%;
  padding: 5px 0;
  background: #FAFAFA;
  border: 1px solid #111111;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-designate-text {
  font-size: 11px;
  font-weight: 600;
  color: #111111;
}

/* 4. 路线货架卡片列表 */
.products-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.route-card {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  transition: transform 0.2s ease;
}

.route-cover-wrap {
  position: relative;
  width: 100%;
  height: 175px;
  background: #F3F4F6;
  overflow: hidden;
}

.route-cover-img {
  width: 100%;
  height: 100%;
}

.cover-badge-city {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(17, 17, 17, 0.65);
  backdrop-filter: blur(6px);
  color: #FFFFFF;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.route-body {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.route-title {
  font-size: 15px;
  font-weight: 700;
  color: #111111;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.route-subtitle {
  font-size: 12px;
  color: #777777;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.route-tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.route-hl-tag {
  font-size: 11px;
  background: #F8F8F7;
  border: 1px solid #EAEAEA;
  color: #555555;
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
}

.route-price-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding-top: 6px;
  border-top: none;
  margin-top: 2px;
}

.price-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.member-price-row {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.member-label {
  font-size: 11px;
  font-weight: 600;
  color: #997A44;
}

.currency-symbol {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.price-val {
  font-size: 18px;
  font-weight: 800;
  color: #111111;
}

.vip-discount-tag {
  font-size: 10px;
  font-weight: 700;
  background: #111111;
  color: #D4AF37;
  padding: 1px 5px;
  border-radius: 3px;
  margin-left: 4px;
}

.original-price-del {
  font-size: 11px;
  color: #999999;
  text-decoration: line-through;
}

.btn-book-action {
  padding: 7px 16px;
  background: #111111;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.btn-book-text {
  font-size: 12px;
  font-weight: 600;
  color: #FFFFFF;
}

/* 底部信任说明 */
.bottom-trust-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 24px 0 10px;
  border-top: 1px solid #EBEBEA;
  text-align: center;
}

.trust-title {
  font-size: 11px;
  font-weight: 700;
  color: #333333;
}

.trust-desc {
  font-size: 10px;
  color: #888888;
}

.trust-copy {
  font-size: 9px;
  color: #AAAAAA;
  margin-top: 4px;
}

/* 悬浮专属管家 */
.floating-concierge {
  position: fixed;
  right: 16px;
  bottom: 74px;
  z-index: 990;
}

.concierge-bubble {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  background: #111111;
  border-radius: 30px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.bubble-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10B981;
}

.bubble-text {
  font-size: 12px;
  font-weight: 600;
  color: #FFFFFF;
}

/* 弹窗通用样式 */
.zen-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
}

.zen-modal-card {
  width: 100%;
  max-width: 320px;
  background: #FFFFFF;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #EBEBEA;
}

.modal-title {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.modal-close {
  font-size: 14px;
  color: #888888;
  padding: 4px;
  cursor: pointer;
}

.modal-body-scroll {
  padding: 16px;
  max-height: 260px;
}

.modal-body-text {
  font-size: 12px;
  color: #444444;
  line-height: 1.6;
}

.modal-cert-highlight {
  margin-top: 12px;
  padding: 10px;
  background: #F8F8F7;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cert-item {
  font-size: 11px;
  color: #222222;
  font-weight: 500;
}

.modal-btn-confirm {
  margin: 12px 16px 16px;
  padding: 10px 0;
  background: #111111;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-btn-text {
  font-size: 13px;
  font-weight: 600;
  color: #FFFFFF;
}

/* 视频播放弹窗 */
.video-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
}

.video-player-wrap {
  width: 90%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.full-video-player {
  width: 100%;
  height: 220px;
  border-radius: 8px;
}

.video-close-btn {
  padding: 6px 16px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
}

.video-close-text {
  font-size: 12px;
  color: #FFFFFF;
}

/* 会员尊享中心 (黑白浅色极简风格) */
.vip-tier-banner {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 14px 14px 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
  border: 1px solid #ECECEC;
  margin-top: 2px;
}

.vip-banner-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.vip-banner-title-box {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.vip-crown-badge {
  display: flex;
  align-items: center;
  gap: 5px;
}

.linear-crown-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.vip-badge-label {
  font-size: 10px;
  font-weight: 700;
  color: #8E8E93;
  letter-spacing: 0.8px;
}

.vip-banner-main-title {
  font-size: 15px;
  font-weight: 800;
  color: #111111;
  letter-spacing: -0.2px;
}

.vip-banner-more {
  display: flex;
  align-items: center;
  gap: 3px;
  background: #F5F5F4;
  border: 1px solid #EBEBEA;
  padding: 3px 9px;
  border-radius: 14px;
  cursor: pointer;
}

.more-text {
  font-size: 11px;
  font-weight: 600;
  color: #333333;
}

.more-arrow {
  font-size: 12px;
  color: #888888;
  line-height: 1;
}

.vip-tier-scroll {
  width: 100%;
  white-space: nowrap;
}

.vip-tier-list {
  display: inline-flex;
  gap: 10px;
  padding: 2px 0;
}

.vip-tier-card {
  width: 154px;
  flex-shrink: 0;
  border-radius: 8px;
  padding: 10px 11px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  box-sizing: border-box;
  position: relative;
  background: #FAFAFA;
  border: 1px solid #EAEAEA;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.02);
}

/* 主流推荐卡片：黑白突出 */
.vip-tier-card.hot {
  background: #FFFFFF;
  border: 1.5px solid #111111;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.06);
}

.tier-name-box {
  display: flex;
  align-items: center;
  gap: 4px;
}

.hot-badge-pill {
  background: #111111;
  color: #FFFFFF;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 4px;
  line-height: 1.2;
  letter-spacing: 0.2px;
}

.tier-card-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.tier-card-name {
  font-size: 13px;
  font-weight: 800;
  color: #111111;
}

.tier-card-price {
  font-size: 13px;
  font-weight: 800;
  color: #111111;
}

.tier-card-discount {
  font-size: 12px;
  color: #444444;
}

.tier-card-discount .highlight {
  font-weight: 800;
  color: #111111;
  background: #EFEFEF;
  padding: 0 4px;
  border-radius: 3px;
  margin-left: 2px;
}

.tier-card-coupon {
  font-size: 10px;
  color: #333333;
  white-space: normal;
  line-height: 1.3;
}

.tier-card-suit {
  font-size: 9px;
  color: #8E8E93;
  margin-top: 2px;
  white-space: normal;
  line-height: 1.25;
}

/* 会籍弹窗样式 (浅色黑白极简) */
.vip-system-modal {
  max-height: 85vh;
  overflow-y: auto;
  width: 90% !important;
  max-width: 380px !important;
  padding: 18px 16px !important;
  border-radius: 14px !important;
  background: #FFFFFF !important;
}

.vip-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.modal-head-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.vip-modal-title {
  font-size: 16px;
  font-weight: 800;
  color: #111111;
}

.vip-modal-close {
  font-size: 16px;
  color: #888888;
  padding: 4px 8px;
  cursor: pointer;
}

.vip-modal-sub {
  font-size: 11px;
  color: #666666;
  margin-bottom: 14px;
  display: block;
}

.vip-matrix-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.matrix-card {
  border: 1px solid #EBEBEA;
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: relative;
  background: #FAFAFA;
}

.matrix-card.hot {
  border: 1.5px solid #111111;
  background: #FFFFFF;
}

.matrix-name-box {
  display: flex;
  align-items: center;
  gap: 5px;
}

.matrix-hot-pill {
  background: #111111;
  color: #FFFFFF;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 4px;
  line-height: 1.2;
}

.matrix-row-1 {
  display: flex;
  align-items: center;
  gap: 8px;
}

.matrix-name {
  font-size: 13px;
  font-weight: 800;
  color: #111111;
}

.matrix-fee {
  font-size: 12px;
  color: #666666;
}

.matrix-discount {
  font-size: 12px;
  color: #111111;
  font-weight: 800;
  margin-left: auto;
  background: #EFEFEF;
  padding: 1px 6px;
  border-radius: 4px;
}

.matrix-discount.bold {
  font-size: 13px;
  font-weight: 800;
}

.matrix-discount.extreme {
  font-size: 13px;
  font-weight: 800;
  background: #111111;
  color: #FFFFFF;
}

.matrix-gift {
  font-size: 11px;
  color: #333333;
  line-height: 1.35;
}

.gift-tag {
  background: #EAEAEA;
  color: #333333;
  font-size: 9px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 3px;
  margin-right: 4px;
}

.matrix-suit {
  font-size: 10px;
  color: #888888;
}

.vip-modal-footer {
  display: flex;
  justify-content: center;
}

.btn-vip-confirm {
  width: 100%;
  background: #111111;
  color: #FFFFFF;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  padding: 10px 0;
  border: none;
}
</style>
