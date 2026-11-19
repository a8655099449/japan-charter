<template>
  <view class="zen-skeleton-wrap">
    <!-- 1. 首页顶部轮播大图骨架 -->
    <view class="skeleton-hero" v-if="type === 'banner'">
      <view class="shimmer-block hero-banner-box"></view>
      <view class="hero-text-group">
        <view class="shimmer-block hero-tag-pill"></view>
        <view class="shimmer-block hero-title-line"></view>
        <view class="shimmer-block hero-sub-line"></view>
      </view>
    </view>

    <!-- 2. 行程卡片骨架 (用于行程安排列表) -->
    <view class="skeleton-trips-list" v-else-if="type === 'trip-card'">
      <view class="skeleton-trip-card" v-for="n in count" :key="n">
        <view class="trip-head-row">
          <view class="shimmer-block tag-pill"></view>
          <view class="shimmer-block status-pill"></view>
        </view>
        <view class="shimmer-block title-row"></view>
        <view class="grid-row">
          <view class="shimmer-block grid-cell"></view>
          <view class="shimmer-block grid-cell"></view>
          <view class="shimmer-block grid-cell"></view>
          <view class="shimmer-block grid-cell"></view>
        </view>
        <view class="shimmer-block address-line"></view>
        <view class="trip-foot-row">
          <view class="shimmer-block order-no"></view>
          <view class="shimmer-block btn-pill"></view>
        </view>
      </view>
    </view>

    <!-- 3. 精选包车路线卡片骨架 (用于首页/路线列表) -->
    <view class="skeleton-products-list" v-else-if="type === 'product-card'">
      <view class="skeleton-product-card" v-for="n in count" :key="n">
        <view class="shimmer-block product-cover"></view>
        <view class="product-body">
          <view class="shimmer-block product-title"></view>
          <view class="shimmer-block product-sub"></view>
          <view class="product-foot">
            <view class="shimmer-block product-price"></view>
            <view class="shimmer-block product-btn"></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 4. 会员中心档案骨架 -->
    <view class="skeleton-profile" v-else-if="type === 'profile'">
      <view class="profile-header-card">
        <view class="shimmer-block avatar-circle"></view>
        <view class="user-meta">
          <view class="shimmer-block user-name"></view>
          <view class="shimmer-block user-sub"></view>
        </view>
      </view>
      <view class="shimmer-block vip-card-box"></view>
      <view class="grid-2col">
        <view class="shimmer-block action-box"></view>
        <view class="shimmer-block action-box"></view>
      </view>
    </view>

    <!-- 5. 通用多行文本列表骨架 -->
    <view class="skeleton-list" v-else>
      <view class="skeleton-list-item" v-for="n in count" :key="n">
        <view class="shimmer-block item-avatar"></view>
        <view class="item-lines">
          <view class="shimmer-block item-line-1"></view>
          <view class="shimmer-block item-line-2"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
interface Props {
  type?: 'banner' | 'trip-card' | 'product-card' | 'profile' | 'list'
  count?: number
}

withDefaults(defineProps<Props>(), {
  type: 'trip-card',
  count: 2,
})
</script>

<style scoped>
.zen-skeleton-wrap {
  width: 100%;
  box-sizing: border-box;
}

/* 核心流光底色与动效 */
.shimmer-block {
  background: linear-gradient(
    90deg,
    #ECECEB 25%,
    #F6F6F5 37%,
    #ECECEB 63%
  );
  background-size: 400% 100%;
  animation: zen-shimmer 1.4s ease infinite;
  border-radius: 6px;
}

@keyframes zen-shimmer {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}

/* 1. Banner 骨架 */
.skeleton-hero {
  position: relative;
  width: 100%;
  height: 410px;
  background: #1A1A1A;
  box-sizing: border-box;
  overflow: hidden;
}

.hero-banner-box {
  width: 100%;
  height: 100%;
  border-radius: 0;
  background: linear-gradient(90deg, #222222 25%, #2D2D2D 37%, #222222 63%);
  background-size: 400% 100%;
}

.hero-text-group {
  position: absolute;
  bottom: 40px;
  left: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hero-tag-pill {
  width: 72px;
  height: 22px;
  border-radius: 11px;
}

.hero-title-line {
  width: 80%;
  height: 28px;
  border-radius: 6px;
}

.hero-sub-line {
  width: 60%;
  height: 16px;
  border-radius: 4px;
}

/* 2. 行程卡片骨架 */
.skeleton-trips-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  box-sizing: border-box;
  padding: 16px;
}

.skeleton-trip-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
}

.trip-head-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tag-pill {
  width: 80px;
  height: 20px;
  border-radius: 10px;
}

.status-pill {
  width: 70px;
  height: 20px;
  border-radius: 10px;
}

.title-row {
  width: 85%;
  height: 22px;
}

.grid-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  background: #FAFAFA;
  padding: 12px;
  border-radius: 8px;
}

.grid-cell {
  height: 18px;
}

.address-line {
  width: 70%;
  height: 16px;
}

.trip-foot-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #F4F4F3;
  padding-top: 12px;
}

.order-no {
  width: 100px;
  height: 16px;
}

.btn-pill {
  width: 90px;
  height: 30px;
  border-radius: 15px;
}

/* 3. 路线卡片骨架 */
.skeleton-products-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 16px;
}

.skeleton-product-card {
  background: #FFFFFF;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.product-cover {
  width: 100%;
  height: 200px;
  border-radius: 0;
}

.product-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.product-title {
  width: 75%;
  height: 22px;
}

.product-sub {
  width: 50%;
  height: 16px;
}

.product-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.product-price {
  width: 80px;
  height: 24px;
}

.product-btn {
  width: 88px;
  height: 32px;
  border-radius: 16px;
}

/* 4. 会员中心骨架 */
.skeleton-profile {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.profile-header-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 4px;
}

.avatar-circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
}

.user-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-name {
  width: 120px;
  height: 22px;
}

.user-sub {
  width: 160px;
  height: 14px;
}

.vip-card-box {
  width: 100%;
  height: 185px;
  border-radius: 14px;
}

.grid-2col {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.action-box {
  height: 80px;
  border-radius: 12px;
}
</style>
