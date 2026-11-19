<template>
  <view class="zen-page-container">
    <!-- 1. 全景英雄大图轮播区域 (Hero Swiper，通顶全景) -->
    <view class="hero-immersive-section">
      <!-- 顶部自定义透明导航栏 (浮于大图顶部，像素级避让胶囊，随页面自然滚动) -->
      <view class="hero-nav-wrapper">
        <zen-navbar
          title="NAGIO"
          theme="transparent"
          :show-back="false"
          :fixed="false"
          :placeholder="false"
          :border="false"
        />
      </view>

      <!-- 骨架屏加载态 -->
      <view class="hero-skeleton-wrap" v-if="isPageLoading">
        <zen-skeleton type="banner" />
      </view>

      <!-- 真实背景轮播 Swiper -->
      <template v-else>
        <!-- 绝对定位撑满底层的轮播大图 -->
        <swiper
          class="hero-bg-swiper"
          circular
          autoplay
          :interval="4500"
          :duration="500"
          @change="onHeroSwiperChange"
        >
          <swiper-item
            v-for="(b, idx) in activeBanners"
            :key="b.id || idx"
            class="hero-swiper-item"
            @tap="goToBannerDetail(b.id)"
          >
            <image class="hero-bg-image" :src="b.imageUrl" mode="aspectFill" />
            <!-- 高级复合光影渐变遮罩 (顶部保护白色 NAGIO 标题，底部保护轮播信息并与下层卡片无缝衔接) -->
            <view class="hero-composite-mask"></view>
          </swiper-item>
        </swiper>

        <!-- 浮动前景交互层 -->
        <view class="hero-foreground-layer">
          <!-- A. 悬浮黑金微透毛玻璃 VIP 会籍特权滚动横幅 -->
          <view class="hero-vip-ticker" @tap="goToVipDetail">
            <swiper
              vertical
              autoplay
              circular
              :interval="3000"
              :duration="400"
              class="hero-ticker-swiper"
            >
              <swiper-item v-for="(item, idx) in vipTickerItems" :key="idx" class="hero-ticker-item">
                <view class="hero-ticker-tag">
                  <image class="hero-ticker-crown" :src="linearCrown" mode="aspectFit" />
                  <text class="hero-ticker-tag-text">{{ item.tag }}</text>
                </view>
                <text class="hero-ticker-content">{{ item.text }}</text>
                <text class="hero-ticker-hl" v-if="item.highlight">{{ item.highlight }}</text>
              </swiper-item>
            </swiper>
            <view class="hero-ticker-action">
              <text class="hero-ticker-action-text">详情</text>
              <text class="hero-ticker-action-arrow">›</text>
            </view>
          </view>

          <!-- B. 轮播图当前项信息与图文详情入口 (吸底微浮) -->
          <view
            class="hero-banner-info-box"
            v-if="currentBanner"
            @tap="goToBannerDetail(currentBanner.id)"
          >
            <view class="hero-banner-tag" v-if="currentBanner.tag">
              <text class="hero-banner-tag-text">{{ currentBanner.tag }}</text>
            </view>
            <text class="hero-banner-title">{{ currentBanner.title }}</text>
            <text class="hero-banner-sub" v-if="currentBanner.subTitle">{{ currentBanner.subTitle }}</text>
          </view>

          <!-- 沉浸式胶囊分页指示器 (固定在右下角专属锚点，彻底杜绝任何漂移跳动) -->
          <view class="hero-dots-indicator" v-if="activeBanners && activeBanners.length > 1">
            <view
              v-for="(b, dotIdx) in activeBanners"
              :key="dotIdx"
              :class="['hero-dot-item', { active: dotIdx === currentBannerIdx }]"
            ></view>
          </view>
        </view>
      </template>
    </view>

    <!-- 3. 下层白色卡片内容区 (圆角弧形向上覆盖，自然纵深流式滚动，彻底杜绝真机截断) -->
    <view class="content-body">
      <!-- 骨架屏加载态 -->
      <view class="index-skeleton-wrap" v-if="isPageLoading">
        <zen-skeleton type="product-card" :count="2" />
      </view>

      <template v-else>
        <!-- A. 金牌在日司导专区 (横向滑动) -->
        <view class="section-container" v-if="displayDrivers.length > 0">
          <view class="section-header">
            <view class="section-title-box">
              <text class="section-title">金牌在日司导</text>
              <text class="section-sub">严选5年以上在日驾龄 · 中日双语熟稔</text>
            </view>
          </view>

          <scroll-view scroll-x class="driver-scroll" :show-scrollbar="false">
            <view class="driver-list">
              <view
                v-for="drv in displayDrivers"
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
                    <text class="driver-rating">★ {{ Number(drv.rating || 5.0).toFixed(1) }}</text>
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

        <!-- B. 城市分类滑动标签栏 -->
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

        <!-- C. 经典包车货架商品卡片列表 -->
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
              <!-- 16:9 封面主图 -->
              <view class="route-cover-wrap">
                <image class="route-cover-img" :src="prd.coverImage" mode="aspectFill" />
                <view class="cover-badge-city">{{ prd.destinationCity }}</view>
              </view>

              <!-- 路线文字信息 -->
              <view class="route-body">
                <text class="route-title">{{ prd.title }}</text>
                <text class="route-subtitle">{{ prd.subTitle }}</text>

                <!-- 核心精简亮点 -->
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
      </template>
    </view>

    <!-- 4. 全局唯一悬浮专属管家快捷入口 (固定右下角，精准避让 TabBar) -->
    <view class="floating-concierge" @tap="openConcierge">
      <view class="concierge-bubble">
        <text class="bubble-dot"></text>
        <text class="bubble-text">专属管家</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad, onShow, onPullDownRefresh, onPageScroll } from '@dcloudio/uni-app'
import { marketingApi, productsApi } from '../../utils/api'
import ZenNavbar from '../../components/ZenNavbar.vue'
import ZenSkeleton from '../../components/ZenSkeleton.vue'

const linearCrown = '/static/icons/crown-black.svg'

// 页面滚动监听：动态流转透明大图导航与纯净白底高奢导航
const isScrolled = ref<boolean>(false)
onPageScroll((e) => {
  const scrolled = e.scrollTop > 80
  if (isScrolled.value !== scrolled) {
    isScrolled.value = scrolled
    // #ifdef MP-WEIXIN
    uni.setNavigationBarColor({
      frontColor: scrolled ? '#000000' : '#ffffff',
      backgroundColor: '#000000',
    })
    // #endif
  }
})

// 设备安全度量与导航栏高度精准计算
const statusBarHeight = ref(20)
const navBarHeight = ref(44)
const navTotalHeight = ref(64)

const initSystemMetrics = () => {
  try {
    const sys = uni.getSystemInfoSync()
    let sHeight = sys.statusBarHeight && sys.statusBarHeight > 0 ? sys.statusBarHeight : 20
    let nHeight = 44

    // #ifdef MP-WEIXIN
    const menu = uni.getMenuButtonBoundingClientRect()
    if (menu && menu.top && menu.height) {
      const topGap = Math.max(4, menu.top - sHeight)
      nHeight = topGap * 2 + menu.height
    }
    // #endif

    // #ifdef H5
    sHeight = 0
    nHeight = 44
    // #endif

    statusBarHeight.value = sHeight
    navBarHeight.value = nHeight
    navTotalHeight.value = sHeight + nHeight
  } catch (e) {
    console.warn('获取系统度量异常:', e)
  }
}

// 响应式状态
const isPageLoading = ref<boolean>(true)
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
const banners = ref<any[]>([])
const activeCategory = ref<string>('all')

// 会员钱包折扣计算
const userWallet = ref<any>(uni.getStorageSync('auth_wallet') || null)
const userDiscountRate = computed(() => {
  return Number(userWallet.value?.discountRate || 1)
})
const hasUserDiscount = computed(() => {
  return userDiscountRate.value > 0 && userDiscountRate.value < 1
})
const userDiscountText = computed(() => {
  if (!hasUserDiscount.value) return ''
  return `${Math.round(userDiscountRate.value * 100) / 10}折`
})

const cleanBannerTitle = (title?: string) => {
  if (!title) return ''
  return title
    .replace(/【官方旗舰】/g, '')
    .replace(/【官方】/g, '')
    .replace(/^【[^】]+】/, '')
    .trim()
}

const cleanBannerTag = (tag?: string) => {
  if (!tag) return ''
  if (tag.includes('认证') || tag.includes('官方')) return ''
  return tag.trim()
}

// 优质兜底数据 (确保在弱网、接口异常或小程序离线时页面不空白、不报错)
const defaultFallbackBanners = [
  {
    id: 'banner_fleet_01',
    title: '日本国交省正规绿牌营运车队全景实录',
    subTitle: '100% 官方商业绿牌 · 法定高额商业险 · 奢华私享出行',
    imageUrl: 'https://charter.kkjss.top/storage/routes/kyoto_01.jpg',
    tag: '绿牌车队',
  },
  {
    id: 'banner_fuji_02',
    title: '富士山与箱根私享单日深度巡游',
    subTitle: '专车上门接送 · 自由掌控驻留时长 · 绝景私汤与秘境',
    imageUrl: 'https://charter.kkjss.top/storage/routes/fuji_01.jpg',
    tag: '私享定制',
  },
  {
    id: 'banner_airport_03',
    title: 'VIP 机场专属无缝接送机',
    subTitle: '航班免费守候 · 举牌专人接机 · 全程协助重物行李搬运',
    imageUrl: 'https://charter.kkjss.top/storage/routes/airport_01.jpg',
    tag: '极速出行',
  },
]

const defaultFallbackDrivers = [
  {
    id: 'drv_01',
    name: '山本健一',
    title: '金牌司导 · 商务礼宾专职',
    drivingYears: 8,
    rating: 5.0,
    avatar: 'https://charter.kkjss.top/storage/drivers/driver_01.jpg',
    specialtyTags: ['中日双语熟稔', '名门球场接送', '高级商务礼仪'],
  },
  {
    id: 'drv_02',
    name: '田中真司',
    title: '资深司导 · 关东关西全境通',
    drivingYears: 10,
    rating: 4.9,
    avatar: 'https://charter.kkjss.top/storage/drivers/driver_02.jpg',
    specialtyTags: ['摄影机位导航', '亲子关怀出行', '私汤秘境向导'],
  },
  {
    id: 'drv_03',
    name: '佐藤拓也',
    title: 'VIP 专属司导 · 富士山专线',
    drivingYears: 6,
    rating: 5.0,
    avatar: 'https://charter.kkjss.top/storage/drivers/driver_03.jpg',
    specialtyTags: ['国交省二种免许', '准点率99%', '全车无烟消毒'],
  },
]

const defaultFallbackProducts = [
  {
    id: 'prd_fuji_01',
    title: '富士山·箱根 经典全景私享一日包车',
    subTitle: '新仓山浅间公园 · 河口湖大石公园 · 日式怀石料理 · 忍野八海',
    destinationCity: '富士山/箱根',
    categoryCodes: ['all', 'fuji'],
    originalPrice: 4200,
    coverImage: 'https://charter.kkjss.top/storage/routes/fuji_01.jpg',
    highlights: ['日式怀石私飨', '正规绿牌商业险', '随停拍照无催促'],
  },
  {
    id: 'prd_kyoto_02',
    title: '京都·奈良 古都名胜与神鹿私享包车',
    subTitle: '伏见稻荷大社 · 清水寺二年坂 · 奈良神鹿公园 · 宇治抹茶道',
    destinationCity: '京都/奈良',
    categoryCodes: ['all', 'kansai'],
    originalPrice: 4600,
    coverImage: 'https://charter.kkjss.top/storage/routes/kyoto_01.jpg',
    highlights: ['名刹深度探访', '中文国士级导游', '全程专属礼宾'],
  },
  {
    id: 'prd_airport_03',
    title: '东京成田/羽田机场 VIP 专属极速接送机',
    subTitle: '航班免费守候 · 举牌专人迎候 · 全程协助大件行李搬运',
    destinationCity: '东京/接送机',
    categoryCodes: ['all', 'airport'],
    originalPrice: 1680,
    coverImage: 'https://charter.kkjss.top/storage/routes/airport_01.jpg',
    highlights: ['航班延误免费等', '无缝出关上车', '直达下榻酒店'],
  },
  {
    id: 'prd_hokkaido_04',
    title: '北海道 札幌·小樽·富良野 浪漫雪景专车巡礼',
    subTitle: '小樽运河浪漫夜景 · 天狗山缆车 · 富良野四季美景 · 登别私汤',
    destinationCity: '北海道',
    categoryCodes: ['all', 'hokkaido'],
    originalPrice: 5200,
    coverImage: 'https://charter.kkjss.top/storage/routes/hokkaido_01.jpg',
    highlights: ['专业雪地防滑链', '双语摄影级司导', '私享温泉小筑'],
  },
]

const currentBannerIdx = ref(0)
const onHeroSwiperChange = (e: any) => {
  currentBannerIdx.value = e.detail.current
}

const activeBanners = computed(() => {
  const rawList = banners.value && banners.value.length > 0 ? banners.value : defaultFallbackBanners
  return rawList.map((b) => ({
    ...b,
    title: cleanBannerTitle(b.title),
    tag: cleanBannerTag(b.tag),
  }))
})

const currentBanner = computed(() => {
  const list = activeBanners.value
  return list[currentBannerIdx.value] || list[0]
})

const displayDrivers = computed(() => {
  return drivers.value && drivers.value.length > 0 ? drivers.value : defaultFallbackDrivers
})

const displayProducts = computed(() => {
  return products.value && products.value.length > 0 ? products.value : defaultFallbackProducts
})

// VIP 会籍滚动横幅条目 (真实对齐国交省官方会员折扣阶梯)
const vipTickerItems = ref([
  { tag: 'VIP会籍', text: '创専尊享储值体系上线 · 全单专享', highlight: '8 ~ 95折' },
  { tag: '尊享白银', text: '累计充值满 ¥1,000 · 全程专享', highlight: '95折特惠' },
  { tag: '尊享黄金', text: '累计充值满 ¥5,000 · 全程专享', highlight: '92折特惠' },
  { tag: '尊享黑金', text: '累计充值满 ¥10,000 · 全程专享', highlight: '88折特惠' },
  { tag: '极上名流', text: '累计充值满 ¥50,000 · 顶格专享', highlight: '80折特惠' },
])

const goToVipDetail = () => {
  uni.navigateTo({
    url: '/pages/vip/index',
  })
}

// 过滤后的产品列表
const filteredProducts = computed(() => {
  const baseList = displayProducts.value
  if (!activeCategory.value || activeCategory.value === 'all') {
    return baseList
  }
  return baseList.filter((p) => {
    return Array.isArray(p.categoryCodes) && p.categoryCodes.includes(activeCategory.value)
  })
})

// 加载全部真实接口数据 (带安全超时保护，防止请求悬挂导致骨架屏长留)
const loadAllData = async () => {
  try {
    // 刷新钱包信息
    const storedWallet = uni.getStorageSync('auth_wallet')
    if (storedWallet) userWallet.value = storedWallet

    // 设置最大 2500ms 超时保护
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), 2500)
    )

    const fetchPromise = Promise.all([
      marketingApi.getConfig().catch(() => null),
      marketingApi.getCategories().catch(() => null),
      marketingApi.getDrivers(true).catch(() => null),
      productsApi.getProducts({ status: 'active' }).catch(() => null),
      marketingApi.getBanners().catch(() => null),
    ])

    const results = (await Promise.race([fetchPromise, timeoutPromise])) as any[]

    if (results) {
      const [cfgRes, catRes, drvRes, prdRes, bannerRes] = results
      if (cfgRes) config.value = cfgRes
      if (catRes && Array.isArray(catRes) && catRes.length > 0) {
        categories.value = catRes.filter((c) => c.isEnabled)
      }
      if (drvRes && Array.isArray(drvRes) && drvRes.length > 0) {
        drivers.value = drvRes
      }
      if (prdRes && Array.isArray(prdRes) && prdRes.length > 0) {
        products.value = prdRes
      }
      if (bannerRes && Array.isArray(bannerRes) && bannerRes.length > 0) {
        banners.value = bannerRes
      }
    }
  } catch (error) {
    console.warn('首页数据加载完成或触发超时保护，使用优质兜底数据:', error)
  } finally {
    // 确保无论如何平滑退出骨架屏
    isPageLoading.value = false
  }
}

// 下拉刷新
onPullDownRefresh(async () => {
  await loadAllData()
  uni.stopPullDownRefresh()
})

// 多端生命周期对齐
onLoad(() => {
  initSystemMetrics()
  loadAllData()
})

onShow(() => {
  // 每次页面可见时更新钱包折扣
  const storedWallet = uni.getStorageSync('auth_wallet')
  if (storedWallet) userWallet.value = storedWallet
})

onMounted(() => {
  initSystemMetrics()
  if (isPageLoading.value) {
    loadAllData()
  }
})

// 交互操作
const selectCategory = (code: string) => {
  activeCategory.value = code
}

const goToBannerDetail = (bannerId: string) => {
  uni.navigateTo({
    url: `/pages/banner-detail/index?id=${bannerId}`,
  })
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
/* ================= 页面主容器 (自然流式滚动，彻底杜绝高度截断) ================= */
.zen-page-container {
  min-height: 100vh;
  background-color: #F8F8F7;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  box-sizing: border-box;
  position: relative;
}

/* ================= 1. 全景沉浸式英雄轮播背景 (Immersive Hero Swiper) ================= */
.hero-immersive-section {
  position: relative;
  width: 100%;
  height: 400px;
  box-sizing: border-box;
  overflow: hidden;
  background-color: #111111;
}

.hero-skeleton-wrap {
  width: 100%;
  height: 100%;
}

.hero-bg-swiper {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.hero-swiper-item {
  position: relative;
  width: 100%;
  height: 100%;
}

.hero-bg-image {
  width: 100%;
  height: 100%;
  display: block;
}

/* 高级双向复合光影渐变遮罩：
   顶部 0%~32%: 深色渐变，保护透明导航栏 NAGIO 大标的高清晰度
   中部 32%~62%: 透光区，展现日本实景与车型质感
   底部 62%~100%: 优雅深色收敛，保证轮播图主副标题清晰并无缝过渡下层卡片
*/
.hero-composite-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.72) 0%,
    rgba(0, 0, 0, 0.32) 30%,
    rgba(0, 0, 0, 0.1) 50%,
    rgba(0, 0, 0, 0.5) 72%,
    rgba(0, 0, 0, 0.86) 100%
  );
  pointer-events: none;
}

.hero-nav-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  pointer-events: auto;
}

/* 前景交互层：通透毛玻璃与高奢排版 */
.hero-foreground-layer {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 88px 16px 36px;
  box-sizing: border-box;
  pointer-events: none;
}

/* 悬浮黑金微透毛玻璃 VIP 特权横幅 */
.hero-vip-ticker {
  display: flex;
  align-items: center;
  background: rgba(18, 18, 18, 0.62);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 8px;
  height: 38px;
  padding: 0 10px;
  box-sizing: border-box;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  pointer-events: auto;
}

.hero-ticker-swiper {
  flex: 1;
  height: 36px;
  overflow: hidden;
}

.hero-ticker-item {
  display: flex;
  align-items: center;
  height: 36px;
  overflow: hidden;
  white-space: nowrap;
}

.hero-ticker-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #D4AF37;
  padding: 2px 6px;
  border-radius: 4px;
  flex-shrink: 0;
  margin-right: 8px;
}

.hero-ticker-crown {
  width: 10px;
  height: 10px;
}

.hero-ticker-tag-text {
  font-size: 10px;
  font-weight: 700;
  color: #111111;
  letter-spacing: 0.2px;
  line-height: 1;
}

.hero-ticker-content {
  font-size: 11px;
  color: #F0F0F0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-ticker-hl {
  font-size: 11px;
  font-weight: 700;
  color: #F8D984;
  margin-left: 4px;
  flex-shrink: 0;
  background: rgba(212, 175, 55, 0.2);
  border: 1px solid rgba(212, 175, 55, 0.35);
  padding: 1px 4px;
  border-radius: 3px;
}

.hero-ticker-action {
  display: flex;
  align-items: center;
  gap: 1px;
  flex-shrink: 0;
  margin-left: 6px;
}

.hero-ticker-action-text {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}

.hero-ticker-action-arrow {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1;
}

/* 轮播图当前项信息与图文详情入口 (底部展示) */
.hero-banner-info-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: calc(100% - 70px);
  cursor: pointer;
  pointer-events: auto;
}

.hero-banner-tag {
  align-self: flex-start;
  margin-bottom: 2px;
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  padding: 3px 8px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.35);
}

.hero-banner-tag-text {
  font-size: 10px;
  font-weight: 600;
  color: #FFFFFF;
  letter-spacing: 0.3px;
}

/* 沉浸式胶囊分页指示器 (绝对固定在右下角，位置永远稳定，彻底杜绝漂移跳动) */
.hero-dots-indicator {
  position: absolute;
  right: 16px;
  bottom: 36px;
  display: flex;
  align-items: center;
  gap: 5px;
  z-index: 5;
  pointer-events: auto;
}

.hero-dot-item {
  width: 6px;
  height: 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.4);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.hero-dot-item.active {
  width: 18px;
  background: #FFFFFF;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.6);
}

.hero-banner-title {
  font-size: 17px;
  font-weight: 700;
  color: #FFFFFF;
  letter-spacing: 0.2px;
  line-height: 1.35;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
  word-break: break-word;
}

.hero-banner-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.4;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

.index-skeleton-wrap {
  width: 100%;
  padding: 8px 0;
  box-sizing: border-box;
}

/* ================= 2. 下层白色卡片内容区 (圆角弧形向上覆盖) ================= */
.content-body {
  position: relative;
  z-index: 10;
  background: #FFFFFF;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.08);
  margin-top: -24px;
  padding: 24px 16px calc(env(safe-area-inset-bottom, 20px) + 50px);
  display: flex;
  flex-direction: column;
  gap: 22px;
  box-sizing: border-box;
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

/* 3. 司导与板块公用头部 */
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
  font-size: 17px;
  font-weight: 800;
  color: #111111;
  letter-spacing: 0.2px;
}

.section-sub {
  font-size: 11px;
  color: #888888;
}

.routes-count-tag {
  font-size: 11px;
  color: #999999;
}

/* 司导卡片横滑 */
.driver-scroll {
  width: 100%;
  white-space: nowrap;
}

.driver-list {
  display: inline-flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: 12px;
  padding: 4px 0 8px;
}

.driver-card {
  width: 170px;
  flex-shrink: 0;
  background: #FFFFFF;
  border-radius: 12px;
  border: 1px solid #EBEBEA;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.driver-thumb-box {
  position: relative;
  width: 100%;
  height: 115px;
  background: #EAEAEA;
}

.driver-avatar-img {
  width: 100%;
  height: 100%;
  display: block;
}

.driver-exp-tag {
  position: absolute;
  bottom: 6px;
  right: 6px;
  background: rgba(17, 17, 17, 0.85);
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 600;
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
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.driver-rating {
  font-size: 11px;
  font-weight: 700;
  color: #D4AF37;
}

.driver-title-text {
  font-size: 11px;
  color: #777777;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.driver-tags-row {
  display: flex;
  gap: 4px;
  margin-top: 2px;
}

.driver-mini-tag {
  font-size: 9px;
  color: #666666;
  background: #F4F4F3;
  padding: 1px 4px;
  border-radius: 3px;
  white-space: nowrap;
}

.btn-designate {
  margin-top: 6px;
  background: #111111;
  border-radius: 6px;
  padding: 5px 0;
  text-align: center;
}

.btn-designate-text {
  font-size: 10.5px;
  font-weight: 600;
  color: #FFFFFF;
}

/* 4. 路线货架商品卡片 */
.products-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.route-card {
  background: #FFFFFF;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #ECECEC;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
}

.route-cover-wrap {
  position: relative;
  width: 100%;
  height: 180px;
  background: #EAEAEA;
}

.route-cover-img {
  width: 100%;
  height: 100%;
  display: block;
}

.cover-badge-city {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(17, 17, 17, 0.8);
  color: #FFFFFF;
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 4px;
  backdrop-filter: blur(4px);
}

.route-body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.route-title {
  font-size: 15.5px;
  font-weight: 700;
  color: #111111;
  line-height: 1.35;
}

.route-subtitle {
  font-size: 11.5px;
  color: #777777;
  line-height: 1.4;
}

.route-tags-row {
  display: flex;
  gap: 6px;
  margin-top: 2px;
}

.route-hl-tag {
  font-size: 10px;
  color: #555555;
  background: #F4F4F3;
  padding: 2px 6px;
  border-radius: 4px;
}

.route-price-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px dashed #EEEEEE;
}

.price-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.member-price-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.member-label {
  font-size: 11px;
  color: #888888;
  margin-right: 4px;
}

.currency-symbol {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.price-val {
  font-size: 18px;
  font-weight: 800;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.vip-discount-tag {
  font-size: 10px;
  font-weight: 700;
  color: #D4AF37;
  background: rgba(212, 175, 55, 0.15);
  padding: 1px 4px;
  border-radius: 3px;
  margin-left: 4px;
}

.original-price-del {
  font-size: 10px;
  color: #AAAAAA;
}

.btn-book-action {
  background: #111111;
  padding: 8px 18px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-book-text {
  font-size: 12px;
  font-weight: 600;
  color: #FFFFFF;
}

/* 5. 底部品质背书声明 */
.bottom-trust-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 20px 0 10px;
  text-align: center;
}

.trust-title {
  font-size: 11.5px;
  font-weight: 700;
  color: #555555;
  letter-spacing: 0.5px;
}

.trust-desc {
  font-size: 10px;
  color: #999999;
}

.trust-copy {
  font-size: 9.5px;
  color: #BBBBBB;
  margin-top: 4px;
}

/* ================= 6. 全局唯一悬浮专属管家快捷入口 ================= */
.floating-concierge {
  position: fixed;
  right: 16px;
  bottom: calc(env(safe-area-inset-bottom, 20px) + 65px);
  z-index: 999;
  cursor: pointer;
}

.concierge-bubble {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #111111;
  color: #FFFFFF;
  padding: 9px 15px;
  border-radius: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.bubble-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10B981;
  box-shadow: 0 0 6px rgba(16, 185, 129, 0.9);
}

.bubble-text {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.3px;
}
</style>
