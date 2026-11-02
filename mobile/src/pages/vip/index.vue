<template>
  <view class="vip-page-wrap">
    <!-- 顶部奢雅标头 -->
    <view class="vip-header-card">
      <view class="vip-header-badge">
        <image class="crown-icon" src="/static/icons/crown-black.svg" mode="aspectFit" />
        <text class="badge-text">NAGIO VIP PRIVILEGE</text>
      </view>
      <text class="vip-main-title">创専 · VIP 尊享会籍体系</text>
      <text class="vip-subtitle">全单专享 8 ~ 95 折 · 赠送最高万元大额礼遇券包 · 权益长期有效</text>

      <!-- 快速数据总览条 -->
      <view class="vip-stat-grid">
        <view class="stat-col">
          <text class="stat-num">4 级</text>
          <text class="stat-lbl">阶梯会籍</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-col">
          <text class="stat-num">最高 8 折</text>
          <text class="stat-lbl">包车专属折扣</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-col">
          <text class="stat-num">¥10,000</text>
          <text class="stat-lbl">封顶抵扣礼券</text>
        </view>
      </view>
    </view>

    <!-- 会籍四大等级详解卡片 -->
    <view class="section-title-wrap">
      <text class="section-title">四大等级特权阶梯</text>
      <text class="section-sub">选择适合您的专属会籍，出行立省数千元</text>
    </view>

    <view class="tier-cards-container">
      <!-- 1. 银卡会员 -->
      <view class="tier-detail-card">
        <view class="card-head">
          <view class="card-title-group">
            <text class="card-name">银卡会员</text>
            <text class="card-tag-sub">短途出行优选</text>
          </view>
          <view class="card-price-box">
            <text class="price-val">¥399</text>
            <text class="price-type">/永久有效</text>
          </view>
        </view>
        <view class="card-discount-bar">
          <text class="discount-label">全单专享包车特权</text>
          <text class="discount-pill">95 折</text>
        </view>
        <view class="card-gift-box">
          <view class="gift-head">
            <text class="gift-icon-tag">开卡礼</text>
            <text class="gift-main">赠送 ¥400 元抵扣券</text>
          </view>
          <text class="gift-desc">满 800 元即可使用，下单自动抵扣</text>
        </view>
        <view class="card-features">
          <view class="feature-item"><text class="check-mark">✓</text><text>东京/关西全线包车、接送机通用 95 折</text></view>
          <view class="feature-item"><text class="check-mark">✓</text><text>专属中日双语管家一对一答疑服务</text></view>
        </view>
      </view>

      <!-- 2. 金卡会员 (主流推荐) -->
      <view class="tier-detail-card hot">
        <view class="hot-corner-badge">主流热荐</view>
        <view class="card-head">
          <view class="card-title-group">
            <view class="name-with-badge">
              <text class="card-name">金卡会员</text>
              <text class="hot-inline-tag">性价比首选</text>
            </view>
            <text class="card-tag-sub">2次以上包车即回本</text>
          </view>
          <view class="card-price-box">
            <text class="price-val">¥699</text>
            <text class="price-type">/永久有效</text>
          </view>
        </view>
        <view class="card-discount-bar">
          <text class="discount-label">全单专享包车特权</text>
          <text class="discount-pill hot-pill">9 折</text>
        </view>
        <view class="card-gift-box">
          <view class="gift-head">
            <text class="gift-icon-tag">开卡礼</text>
            <text class="gift-main">赠送 ¥700 元抵扣券</text>
          </view>
          <text class="gift-desc">满 2000 元即可使用，开卡即回本省钱</text>
        </view>
        <view class="card-features">
          <view class="feature-item"><text class="check-mark">✓</text><text>全线日租包车及跨城多日行程专属 9 折</text></view>
          <view class="feature-item"><text class="check-mark">✓</text><text>优先调度 5 年以上驾龄金牌在日老司机</text></view>
          <view class="feature-item"><text class="check-mark">✓</text><text>免费提供儿童安全座椅 1 个（需提前预约）</text></view>
        </view>
      </view>

      <!-- 3. 钻卡会员 -->
      <view class="tier-detail-card">
        <view class="card-head">
          <view class="card-title-group">
            <text class="card-name">钻卡会员</text>
            <text class="card-tag-sub">高频出行 / 家庭深度游</text>
          </view>
          <view class="card-price-box">
            <text class="price-val">¥1,999</text>
            <text class="price-type">/永久有效</text>
          </view>
        </view>
        <view class="card-discount-bar">
          <text class="discount-label">全单专享包车特权</text>
          <text class="discount-pill">85 折</text>
        </view>
        <view class="card-gift-box">
          <view class="gift-head">
            <text class="gift-icon-tag">开卡礼</text>
            <text class="gift-main">赠送 ¥2,000 元抵扣券</text>
          </view>
          <text class="gift-desc">满 3000 元可用，单单享受折上满减</text>
        </view>
        <view class="card-features">
          <view class="feature-item"><text class="check-mark">✓</text><text>所有自选与定制路线享受 85 折大额特惠</text></view>
          <view class="feature-item"><text class="check-mark">✓</text><text>高星级组长司导优先匹配，熟悉当地私房秘境</text></view>
          <view class="feature-item"><text class="check-mark">✓</text><text>支持提前 24 小时无损调整出行时间</text></view>
        </view>
      </view>

      <!-- 4. 黑金卡会员 -->
      <view class="tier-detail-card">
        <view class="card-head">
          <view class="card-title-group">
            <text class="card-name">黑金卡会员</text>
            <text class="card-tag-sub">企业接待 / 尊贵名流</text>
          </view>
          <view class="card-price-box">
            <text class="price-val">¥9,999</text>
            <text class="price-type">/永久有效</text>
          </view>
        </view>
        <view class="card-discount-bar">
          <text class="discount-label">全单专享包车特权</text>
          <text class="discount-pill dark-pill">8 折</text>
        </view>
        <view class="card-gift-box">
          <view class="gift-head">
            <text class="gift-icon-tag">开卡礼</text>
            <text class="gift-main">赠送 ¥10,000 元券包</text>
          </view>
          <text class="gift-desc">分 10 张 ¥1,000 券，每次满 3,000 抵扣 1,000</text>
        </view>
        <view class="card-features">
          <view class="feature-item"><text class="check-mark">✓</text><text>顶奢会籍专属 8 折底价，年度大额出行终极权益</text></view>
          <view class="feature-item"><text class="check-mark">✓</text><text>专属高级行程定制师全程协助路线与米其林预订</text></view>
          <view class="feature-item"><text class="check-mark">✓</text><text>支持指定特定车型（埃尔法顶配 / 雷克萨斯 LM）</text></view>
        </view>
      </view>
    </view>

    <!-- 会员五大保障与特权说明 -->
    <view class="section-title-wrap">
      <text class="section-title">会籍五大核心保障</text>
      <text class="section-sub">日系匠心标准 · 尊贵安心随行</text>
    </view>

    <view class="guarantee-grid">
      <view class="guarantee-item">
        <text class="guarantee-num">01</text>
        <text class="guarantee-title">正规绿牌营运资质</text>
        <text class="guarantee-desc">日本国土交通省许可营运车辆，100%全额法定乘客高额商业险覆盖。</text>
      </view>
      <view class="guarantee-item">
        <text class="guarantee-num">02</text>
        <text class="guarantee-title">老牌司导无烟车舱</text>
        <text class="guarantee-desc">严选在日驾龄5年以上双语司导，全车深度消毒杀菌、拒绝车内吸烟。</text>
      </view>
      <view class="guarantee-item">
        <text class="guarantee-num">03</text>
        <text class="guarantee-title">全单折抵透明计价</text>
        <text class="guarantee-desc">包车预约价格即为最终结算价，无任何隐形消费，会员折扣实时生效。</text>
      </view>
      <view class="guarantee-item">
        <text class="guarantee-num">04</text>
        <text class="guarantee-title">极简预约专属通道</text>
        <text class="guarantee-desc">会员预约享优先派单响应，急单极速确认，行程突发情况管家极速协调。</text>
      </view>
    </view>

    <!-- 底部常驻操作栏 -->
    <view class="bottom-action-bar">
      <view class="action-left" @tap="contactConcierge">
        <image class="concierge-icon" src="/static/icons/concierge.svg" mode="aspectFit" />
        <text class="concierge-lbl">咨询管家</text>
      </view>
      <view class="action-btn" @tap="handleJoinVip">
        <text class="btn-text">立即开通会员 · 享出行特权</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const contactConcierge = () => {
  uni.navigateTo({
    url: '/pages/concierge/index'
  })
}

const handleJoinVip = () => {
  uni.showModal({
    title: '开通会籍咨询',
    content: 'VIP 会籍现支持微信授权极速激活或由专属管家一对一开通办理。是否立即联系专属管家？',
    confirmText: '联系管家',
    cancelText: '稍后再说',
    confirmColor: '#111111',
    success: (res) => {
      if (res.confirm) {
        contactConcierge()
      }
    }
  })
}
</script>

<style scoped>
.vip-page-wrap {
  min-height: 100vh;
  background-color: #F8F8F7;
  padding: 16px 16px 100px;
  box-sizing: border-box;
}

/* 顶部奢雅标头卡片 */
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
  margin-bottom: 16px;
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

/* 标题区 */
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

/* 等级卡片 */
.tier-cards-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.tier-detail-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #EBEBEA;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  position: relative;
  overflow: hidden;
}

.tier-detail-card.hot {
  border: 1.5px solid #111111;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.hot-corner-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #111111;
  color: #FFFFFF;
  font-size: 9px;
  font-weight: 700;
  padding: 3px 8px;
  border-bottom-left-radius: 8px;
  letter-spacing: 0.5px;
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
  gap: 2px;
}

.price-val {
  font-size: 18px;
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

.discount-pill.dark-pill {
  background: #000000;
  color: #FFFFFF;
}

.card-gift-box {
  background: #F8F9FA;
  border-radius: 6px;
  padding: 8px 10px;
  margin-bottom: 12px;
  border-left: 3px solid #111111;
}

.gift-head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 2px;
}

.gift-icon-tag {
  background: #EAEAEA;
  color: #222222;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 4px;
  border-radius: 3px;
}

.gift-main {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.gift-desc {
  font-size: 10px;
  color: #666666;
}

.card-features {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #555555;
  line-height: 1.3;
}

.check-mark {
  color: #111111;
  font-weight: 800;
  font-size: 12px;
}

/* 保障网格 */
.guarantee-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 30px;
}

.guarantee-item {
  background: #FFFFFF;
  border-radius: 10px;
  padding: 12px 10px;
  border: 1px solid #ECECEC;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.guarantee-num {
  font-size: 12px;
  font-weight: 800;
  color: #8E8E93;
}

.guarantee-title {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.guarantee-desc {
  font-size: 10px;
  color: #777777;
  line-height: 1.35;
}

/* 底部操作条 */
.bottom-action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  border-top: 1px solid #ECECEC;
  padding: 10px 16px;
  padding-bottom: calc(10px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.04);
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
  padding: 12px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.btn-text {
  font-size: 14px;
  font-weight: 700;
  color: #FFFFFF;
}
</style>
