<template>
  <view class="zen-topup-page">
    <scroll-view scroll-y class="topup-scroll">
      <view class="topup-content">
        <!-- 1. 当前账户余额卡片 -->
        <view class="current-balance-card">
          <view class="balance-meta-box">
            <text class="balance-card-sub">MIYABI JAPAN VIP WALLET</text>
            <text class="balance-card-title">当前储值可用余额</text>
          </view>
          <view class="balance-sum-row">
            <text class="currency-tag">円</text>
            <text class="balance-big-val">{{ Number(wallet.balance || 0).toLocaleString() }}</text>
            <text class="balance-rmb-sub">约合 ¥{{ (Number(wallet.balance || 0) * 0.048).toFixed(0) }} RMB</text>
          </view>
          <view class="balance-detail-pills">
            <text class="pill-item">本金：{{ Number(wallet.baseBalance || 0).toLocaleString() }} 円</text>
            <text class="pill-item">礼遇金：{{ Number(wallet.bonusBalance || 0).toLocaleString() }} 円</text>
            <text class="pill-item highlight">全日包车 8.8 折</text>
          </view>
        </view>

        <!-- 2. 储值档位选择 -->
        <view class="section-card">
          <view class="section-card-title-row">
            <text class="section-card-title">请选择储值尊享档位</text>
            <text class="section-tip">实时到账 · 赠额即刻可用</text>
          </view>

          <view class="tiers-grid">
            <view
              v-for="tier in tiers"
              :key="tier.id"
              class="tier-card"
              :class="{ selected: selectedTierId === tier.id }"
              @tap="selectTier(tier)"
            >
              <view class="tier-tag-pill" v-if="tier.tag">{{ tier.tag }}</view>
              <text class="tier-name">{{ tier.name }}</text>
              <view class="tier-amount-row">
                <text class="tier-amount-val">{{ (tier.amount / 10000).toFixed(0) }}万</text>
                <text class="tier-amount-unit">円</text>
              </view>
              <view class="tier-bonus-badge" v-if="tier.bonus > 0">
                <text class="bonus-text">赠送 {{ Number(tier.bonus).toLocaleString() }} 円</text>
              </view>
              <text class="tier-rmb-estimate">{{ tier.rmbEstimate }}</text>
            </view>
          </view>
        </view>

        <!-- 3. 所选档位礼遇明细 -->
        <view class="section-card" v-if="activeTier">
          <text class="section-card-title">档位专享权益礼遇</text>
          <view class="active-tier-summary">
            <view class="summary-line">
              <text class="line-k">实付充值本金</text>
              <text class="line-v bold">{{ Number(activeTier.amount).toLocaleString() }} 円 ({{ activeTier.rmbEstimate }})</text>
            </view>
            <view class="summary-line" v-if="activeTier.bonus > 0">
              <text class="line-k">尊享赠送金额</text>
              <text class="line-v bonus">+{{ Number(activeTier.bonus).toLocaleString() }} 円</text>
            </view>
            <view class="summary-line total">
              <text class="line-k bold">实际到账总可用额度</text>
              <text class="line-v total-val">{{ Number(activeTier.amount + (activeTier.bonus || 0)).toLocaleString() }} 円</text>
            </view>
          </view>

          <!-- 礼遇清单 -->
          <view class="tier-benefits-list">
            <view v-for="(b, bIdx) in (activeTier.benefits || [])" :key="bIdx" class="benefit-row">
              <text class="benefit-check">✔</text>
              <text class="benefit-desc">{{ b }}</text>
            </view>
          </view>
        </view>

        <!-- 4. 充值与资金安全保障 -->
        <view class="safety-box">
          <text class="safety-title">创専私享 · 资金与服务保障</text>
          <text class="safety-desc">储值资金全程受日本资金决济法及正规对公账户严格保护，随用随扣，全额开具正规发票（可开具日本内阁增值税消费税发票或中国国内企业增值税普通发票）。</text>
        </view>
      </view>
    </scroll-view>

    <!-- 底部固定充值支付操作栏 -->
    <view class="topup-bottom-bar" v-if="activeTier">
      <view class="pay-amount-box">
        <text class="pay-amount-label">微信支付总额</text>
        <view class="pay-amount-row">
          <text class="pay-currency">円</text>
          <text class="pay-num">{{ Number(activeTier.amount).toLocaleString() }}</text>
          <text class="pay-rmb-tag">约 ¥{{ (Number(activeTier.amount) * 0.048).toFixed(0) }} RMB</text>
        </view>
      </view>

      <view class="pay-action-buttons">
        <!-- 正式/测试微信充值按钮 -->
        <view
          class="btn-topup-main"
          :class="{ loading: isProcessing }"
          @tap="handleInitiateTopup"
        >
          <text class="btn-topup-text">{{ isProcessing ? '发起支付中...' : '微信支付充值' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { walletApi, authApi } from '../../utils/api'

const wallet = ref<any>({})
const tiers = ref<any[]>([])
const selectedTierId = ref<string>('')
const isProcessing = ref<boolean>(false)

const getCurrentUserId = () => {
  const user = authApi.getUser()
  return user?.id || user?.username || 'USR-ROOT'
}

const activeTier = computed(() => {
  return tiers.value.find((t) => t.id === selectedTierId.value) || tiers.value[0]
})

const loadData = async () => {
  try {
    const uid = getCurrentUserId()
    const [wRes, tRes] = await Promise.all([
      walletApi.getWallet(uid),
      walletApi.getTiers(),
    ])
    if (wRes) wallet.value = wRes
    if (Array.isArray(tRes)) {
      tiers.value = tRes
      if (!selectedTierId.value && tRes.length > 0) {
        // 默认选择 100 万档或第一档
        const defaultTier = tRes.find((t) => t.id === 'tier_100w') || tRes[0]
        selectedTierId.value = defaultTier.id
      }
    }
  } catch (err) {
    console.error('加载充值档位数据失败:', err)
  }
}

onMounted(() => {
  loadData()
})

const selectTier = (tier: any) => {
  selectedTierId.value = tier.id
}

// 发起充值
const handleInitiateTopup = async () => {
  if (isProcessing.value || !activeTier.value) return
  isProcessing.value = true

  try {
    const uid = getCurrentUserId()
    // 1. 创建充值单
    const rechargeRes = await walletApi.createRecharge({
      tierId: activeTier.value.id,
      amount: activeTier.value.amount,
      paymentMethod: 'wechat',
    }, uid)

    const orderNo = rechargeRes.orderNo || `REC-${Date.now()}`

    // 2. 模拟/真实微信支付收银台
    uni.showModal({
      title: '微信支付确认',
      content: `充值档位：${activeTier.value.name}\n实付金额：${Number(activeTier.value.amount).toLocaleString()} 円 (约合 ¥${(Number(activeTier.value.amount) * 0.048).toFixed(0)} RMB)\n到账总额：${Number(activeTier.value.amount + (activeTier.value.bonus || 0)).toLocaleString()} 円\n\n点击【确认支付】走通方案一测试支付回调。`,
      confirmText: '确认支付',
      cancelText: '取消',
      success: async (modalRes) => {
        if (modalRes.confirm) {
          uni.showLoading({ title: '正在清算充值...' })
          await walletApi.mockPay({ orderNo, result: 'success' })
          uni.hideLoading()

          uni.showToast({
            title: '储值成功！已实时到账',
            icon: 'success',
            duration: 2000,
          })

          // 重新刷新本地钱包余额
          await loadData()

          // 全局广播钱包余额更新事件，预约页与会员中心即时刷新
          uni.$emit('wallet-updated')

          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      },
    })
  } catch (error: any) {
    console.error('发起充值失败:', error)
  } finally {
    isProcessing.value = false
  }
}
</script>

<style scoped>
.zen-topup-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #F8F8F7;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.topup-scroll {
  flex: 1;
  height: 0;
}

.topup-content {
  padding: 16px 16px 90px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 1. 当前余额卡片 */
.current-balance-card {
  background: #111111;
  border-radius: 14px;
  padding: 20px 18px;
  color: #FFFFFF;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.balance-meta-box {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.balance-card-sub {
  font-size: 10px;
  color: #888888;
  letter-spacing: 1.5px;
  font-weight: 600;
}

.balance-card-title {
  font-size: 13px;
  color: #CCCCCC;
}

.balance-sum-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.currency-tag {
  font-size: 16px;
  font-weight: 700;
}

.balance-big-val {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.balance-rmb-sub {
  font-size: 11px;
  color: #AAAAAA;
  margin-left: 6px;
}

.balance-detail-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  padding-top: 10px;
}

.pill-item {
  font-size: 10px;
  color: #AAAAAA;
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 7px;
  border-radius: 4px;
}

.pill-item.highlight {
  background: #FFFFFF;
  color: #111111;
  font-weight: 700;
}

/* 2. 档位选择区 */
.section-card {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.section-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #EBEBEA;
  padding-bottom: 10px;
}

.section-card-title {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.section-tip {
  font-size: 11px;
  color: #888888;
}

.tiers-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.tier-card {
  position: relative;
  background: #F8F8F7;
  border: 1.5px solid #EBEBEA;
  border-radius: 10px;
  padding: 14px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tier-card.selected {
  background: #FFFFFF;
  border-color: #111111;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.tier-tag-pill {
  position: absolute;
  top: -8px;
  right: 8px;
  background: #111111;
  color: #FFFFFF;
  font-size: 9px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 10px;
}

.tier-name {
  font-size: 12px;
  font-weight: 600;
  color: #333333;
}

.tier-amount-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.tier-amount-val {
  font-size: 20px;
  font-weight: 800;
  color: #111111;
}

.tier-amount-unit {
  font-size: 11px;
  font-weight: 700;
  color: #111111;
}

.tier-bonus-badge {
  background: #111111;
  padding: 2px 6px;
  border-radius: 3px;
}

.bonus-text {
  font-size: 10px;
  font-weight: 700;
  color: #FFFFFF;
}

.tier-rmb-estimate {
  font-size: 10px;
  color: #888888;
}

/* 3. 档位礼遇明细 */
.active-tier-summary {
  background: #F8F8F7;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.summary-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #555555;
}

.summary-line.total {
  border-top: 1px dashed #EBEBEA;
  padding-top: 8px;
  margin-top: 2px;
}

.line-k.bold {
  font-weight: 700;
  color: #111111;
}

.line-v.bold {
  font-weight: 700;
  color: #111111;
}

.line-v.bonus {
  color: #10B981;
  font-weight: 700;
}

.line-v.total-val {
  font-size: 15px;
  font-weight: 800;
  color: #111111;
}

.tier-benefits-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}

.benefit-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.benefit-check {
  font-size: 11px;
  color: #111111;
  margin-top: 1px;
}

.benefit-desc {
  font-size: 12px;
  color: #444444;
  line-height: 1.4;
}

/* 4. 安全说明 */
.safety-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 8px;
}

.safety-title {
  font-size: 11px;
  font-weight: 700;
  color: #333333;
}

.safety-desc {
  font-size: 10px;
  color: #888888;
  line-height: 1.5;
}

/* 底部操作条 */
.topup-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: #FFFFFF;
  border-top: 1px solid #EBEBEA;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 99;
}

.pay-amount-box {
  display: flex;
  flex-direction: column;
}

.pay-amount-label {
  font-size: 10px;
  color: #888888;
}

.pay-amount-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.pay-currency {
  font-size: 12px;
  font-weight: 700;
}

.pay-num {
  font-size: 19px;
  font-weight: 800;
  color: #111111;
}

.pay-rmb-tag {
  font-size: 10px;
  color: #888888;
  margin-left: 4px;
}

.pay-action-buttons {
  display: flex;
  gap: 8px;
}

.btn-topup-main {
  padding: 10px 22px;
  background: #111111;
  border-radius: 6px;
  cursor: pointer;
}

.btn-topup-main.loading {
  opacity: 0.7;
}

.btn-topup-text {
  font-size: 13px;
  font-weight: 700;
  color: #FFFFFF;
}
</style>
