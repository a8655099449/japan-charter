<template>
  <view class="banner-detail-page">
    <!-- 加载中 -->
    <view class="loading-state" v-if="loading">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载详情中...</text>
    </view>

    <!-- 404 / 未找到 -->
    <view class="empty-state" v-else-if="!banner || !banner.id">
      <view class="empty-icon-wrap">
        <image class="empty-icon" src="/static/icons/shield-black.svg" mode="aspectFit" />
      </view>
      <text class="empty-title">未找到相关内容</text>
      <text class="empty-sub">该资讯或活动可能已下线</text>
      <view class="btn-back-home" @tap="goHome">
        <text class="btn-back-text">返回首页</text>
      </view>
    </view>

    <!-- 正常图文详情主体 -->
    <scroll-view scroll-y class="detail-scroll" v-else>
      <!-- 1. 顶部大图封面 (纯净通透呈现，无多余遮挡浮标) -->
      <view class="hero-cover-wrap" v-if="banner.imageUrl">
        <image class="hero-cover-img" :src="banner.imageUrl" mode="aspectFill" />
        <view class="hero-cover-gradient"></view>
      </view>

      <view class="content-container">
        <!-- 2. 文章标题与副标题 -->
        <view class="article-header">
          <view class="article-meta-row">
            <text class="meta-brand">MIYABI CHARTER</text>
            <text class="meta-dot" v-if="cleanTag">·</text>
            <text class="meta-category" v-if="cleanTag">{{ cleanTag }}</text>
          </view>
          <text class="article-title">{{ banner.title }}</text>
          <text class="article-sub" v-if="banner.subTitle">{{ banner.subTitle }}</text>
          <view class="article-divider"></view>
        </view>

        <!-- 3. 富文本内容区域 -->
        <view class="rich-body-wrap">
          <rich-text :nodes="formattedRichContent" class="rich-article-content"></rich-text>
        </view>

        <!-- 4. 底部品质服务保障卡 -->
        <view class="quality-guarantee-card">
          <view class="guarantee-head">
            <text class="guarantee-title">雅行日本 · 国宾级服务保障</text>
          </view>
          <view class="guarantee-grid">
            <view class="guarantee-item">
              <text class="item-title">国交省绿牌认证</text>
              <text class="item-desc">全车正规营运牌照，拒绝非法白牌黑车</text>
            </view>
            <view class="guarantee-item">
              <text class="item-title">金牌在日司导</text>
              <text class="item-desc">五年以上当地驾龄，中日双语专属随行</text>
            </view>
            <view class="guarantee-item">
              <text class="item-title">千万级乘员险</text>
              <text class="item-desc">全座法定商业保险，尊享无忧安全出行</text>
            </view>
            <view class="guarantee-item">
              <text class="item-title">无隐形加价</text>
              <text class="item-desc">一口价全包机制，无任何隐形消费与推销</text>
            </view>
          </view>
        </view>

        <view class="bottom-spacer"></view>
      </view>
    </scroll-view>

    <!-- 底部固定咨询与预约操作栏 -->
    <view class="action-dock" v-if="banner && banner.id">
      <view class="btn-dock-concierge" @tap="goToConcierge">
        <image class="dock-icon" src="/static/icons/concierge.png" mode="aspectFit" />
        <text class="dock-concierge-text">专属管家</text>
      </view>
      <view class="btn-dock-booking" @tap="goToBooking">
        <text class="dock-booking-text">立即定制此行程 / 预约包车</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { marketingApi } from '../../utils/api'

interface BannerDetail {
  id: string
  title: string
  subTitle?: string
  imageUrl: string
  tag?: string
  richContent?: string
  createdAt?: string
}

const banner = ref<BannerDetail | null>(null)
const loading = ref<boolean>(true)

// 清理无意义标签，彻底过滤"官方认证"等空洞标签
const cleanTag = computed(() => {
  const t = banner.value?.tag?.trim()
  if (!t || t.includes('认证') || t.includes('官方') || t === 'VIP 官方资讯') return ''
  return t
})

// 富文本适配处理 (保证所有图片自适应100%并有圆角，段落有优雅行距)
const formattedRichContent = computed(() => {
  let content = banner.value?.richContent || ''
  if (!content) {
    return '<p style="color: #888888; font-size: 14px; text-align: center; padding: 30px 0;">暂无详细图文内容</p>'
  }

  // 格式化处理 img 标签添加内联样式以兼容小程序与各种机型
  content = content.replace(
    /<img([^>]*)>/gi,
    (match, p1) => {
      // 避免重复覆盖已有 style
      if (/style=["']/i.test(p1)) {
        return match.replace(/style=["']([^"']*)["']/i, 'style="$1;max-width:100% !important;height:auto !important;border-radius:8px;display:block;margin:14px 0;"')
      }
      return `<img${p1} style="max-width:100% !important;height:auto !important;border-radius:8px;display:block;margin:14px 0;" />`
    }
  )

  // 处理 p 标签行高与间距
  content = content.replace(
    /<p([^>]*)>/gi,
    (match, p1) => {
      if (/style=["']/i.test(p1)) {
        return match.replace(/style=["']([^"']*)["']/i, 'style="$1;line-height:1.8;margin-bottom:14px;color:#222222;font-size:15px;"')
      }
      return `<p${p1} style="line-height:1.8;margin-bottom:14px;color:#222222;font-size:15px;">`
    }
  )

  // 处理 h2
  content = content.replace(
    /<h2([^>]*)>/gi,
    '<h2$1 style="font-size:18px;font-weight:700;color:#111111;margin-top:24px;margin-bottom:10px;padding-left:10px;border-left:3px solid #111111;">'
  )

  // 处理 h3
  content = content.replace(
    /<h3([^>]*)>/gi,
    '<h3$1 style="font-size:16px;font-weight:600;color:#111111;margin-top:20px;margin-bottom:8px;">'
  )

  // 处理 blockquote
  content = content.replace(
    /<blockquote([^>]*)>/gi,
    '<blockquote$1 style="margin:16px 0;padding:12px 14px;background:#F8F8F7;border-left:3px solid #C5A059;border-radius:0 6px 6px 0;font-size:14px;color:#444444;line-height:1.7;">'
  )

  return content
})

onLoad(async (options: any) => {
  const id = options?.id
  if (!id) {
    loading.value = false
    return
  }

  try {
    loading.value = true
    const res = await marketingApi.getBannerById(id)
    if (res) {
      banner.value = res
      if (res.title) {
        uni.setNavigationBarTitle({
          title: res.title
        })
      }
    }
  } catch (error) {
    console.error('加载轮播图文详情失败:', error)
  } finally {
    loading.value = false
  }
})

const goHome = () => {
  uni.reLaunch({
    url: '/pages/index/index'
  })
}

const goToConcierge = () => {
  uni.navigateTo({
    url: '/pages/concierge/index'
  })
}

const goToBooking = () => {
  uni.navigateTo({
    url: '/pages/booking/index'
  })
}
</script>

<style scoped>
.banner-detail-page {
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

/* 顶部封面 */
.hero-cover-wrap {
  position: relative;
  width: 100%;
  height: 440rpx;
  background: #1A1A1A;
  overflow: hidden;
}

.hero-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-cover-gradient {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 120rpx;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.45), transparent);
}

.hero-cover-tag {
  position: absolute;
  top: 24rpx;
  left: 24rpx;
  background: rgba(17, 17, 17, 0.82);
  backdrop-filter: blur(8px);
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.2);
}

.tag-txt {
  font-size: 22rpx;
  font-weight: 600;
  color: #FFFFFF;
  letter-spacing: 0.5px;
}

/* 容器 */
.content-container {
  padding: 32rpx 32rpx 40rpx;
}

.article-header {
  margin-bottom: 30rpx;
}

.article-meta-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 14rpx;
}

.meta-brand {
  font-size: 20rpx;
  font-weight: 700;
  color: #111111;
  letter-spacing: 1px;
}

.meta-dot {
  font-size: 20rpx;
  color: #CCCCCC;
}

.meta-category {
  font-size: 20rpx;
  color: #666666;
}

.article-title {
  display: block;
  font-size: 38rpx;
  font-weight: 700;
  line-height: 1.4;
  color: #111111;
  margin-bottom: 12rpx;
}

.article-sub {
  display: block;
  font-size: 26rpx;
  color: #666666;
  line-height: 1.5;
}

.article-divider {
  width: 100%;
  height: 1rpx;
  background: #EBEBEA;
  margin-top: 28rpx;
}

/* 富文本内容 */
.rich-body-wrap {
  padding: 10rpx 0 30rpx;
}

.rich-article-content {
  font-size: 30rpx;
  line-height: 1.85;
  color: #222222;
  word-break: break-word;
}

/* 品质卡 */
.quality-guarantee-card {
  margin-top: 24rpx;
  padding: 28rpx;
  background: #F9F9F8;
  border: 1rpx solid #EBEBEA;
  border-radius: 12rpx;
}

.guarantee-head {
  margin-bottom: 20rpx;
}

.guarantee-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #111111;
  letter-spacing: 0.5px;
}

.guarantee-grid {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.guarantee-item {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.item-title {
  font-size: 24rpx;
  font-weight: 600;
  color: #222222;
}

.item-desc {
  font-size: 22rpx;
  color: #777777;
  line-height: 1.4;
}

.bottom-spacer {
  height: 160rpx;
}

/* 底部操作固定条 */
.action-dock {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 110rpx;
  background: #FFFFFF;
  border-top: 1rpx solid #EBEBEA;
  display: flex;
  align-items: center;
  padding: 0 28rpx;
  gap: 20rpx;
  z-index: 99;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.btn-dock-concierge {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  width: 100rpx;
  height: 80rpx;
}

.dock-icon {
  width: 36rpx;
  height: 36rpx;
}

.dock-concierge-text {
  font-size: 20rpx;
  color: #444444;
}

.btn-dock-booking {
  flex: 1;
  height: 80rpx;
  background: #111111;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dock-booking-text {
  font-size: 26rpx;
  font-weight: 600;
  color: #FFFFFF;
  letter-spacing: 0.5px;
}

/* 加载与空状态 */
.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 70vh;
  gap: 16rpx;
  padding: 0 40rpx;
  text-align: center;
}

.loading-spinner {
  width: 48rpx;
  height: 48rpx;
  border: 4rpx solid #EBEBEA;
  border-top-color: #111111;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 26rpx;
  color: #888888;
}

.empty-icon-wrap {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: #F4F4F3;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10rpx;
}

.empty-icon {
  width: 48rpx;
  height: 48rpx;
}

.empty-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #111111;
}

.empty-sub {
  font-size: 24rpx;
  color: #888888;
}

.btn-back-home {
  margin-top: 20rpx;
  padding: 16rpx 40rpx;
  background: #111111;
  border-radius: 8rpx;
}

.btn-back-text {
  font-size: 26rpx;
  color: #FFFFFF;
}
</style>
