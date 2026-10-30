<template>
  <view class="zen-topup-page">
    <scroll-view scroll-y class="topup-scroll">
      <view class="topup-content">
        <!-- 1. 当前账户余额卡片 (纯人民币结算) -->
        <view class="current-balance-card">
          <view class="balance-meta-box">
            <text class="balance-card-sub">NAGIO VIP WALLET</text>
            <text class="balance-card-title">当前储值可用余额 (CNY)</text>
          </view>
          <view class="balance-sum-row">
            <text class="currency-tag">¥</text>
            <text class="balance-big-val">{{ Number(wallet.balance || 0).toLocaleString() }}</text>
          </view>
          <view class="balance-detail-pills">
            <text class="pill-item">本金：¥{{ Number(wallet.baseBalance || 0).toLocaleString() }}</text>
            <text class="pill-item">礼遇金：¥{{ Number(wallet.bonusBalance || 0).toLocaleString() }}</text>
            <text class="pill-item highlight">{{ wallet.hasDiscount && wallet.discountText ? '已享全单 ' + wallet.discountText : '充值达标享专属折扣' }}</text>
          </view>
        </view>

        <!-- 2. 储值档位选择 -->
        <view class="section-card">
          <view class="section-card-title-row">
            <text class="section-card-title">请选择储值尊享档位</text>
            <text class="section-tip">实时到账 · 赠额即刻可用</text>
          </view>

          <!-- 档位网格 (含自定义金额卡片) -->
          <view class="tiers-grid">
            <!-- 常规档位列表 (由后台配置动态加载) -->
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
                <text class="tier-amount-unit">¥</text>
                <text class="tier-amount-val">{{ Number(tier.amount).toLocaleString() }}</text>
              </view>
              <view class="tier-bonus-badge" v-if="tier.bonus > 0">
                <text class="bonus-text">赠送 ¥{{ Number(tier.bonus).toLocaleString() }}</text>
              </view>
            </view>

            <!-- 自定义金额卡片 (自由充，最低0.1元) -->
            <view
              class="tier-card tier-card-custom"
              :class="{ selected: isCustomTier }"
              @tap="selectCustomTier"
            >
              <view class="tier-tag-pill custom-tag">自由充</view>
              <text class="tier-name">自定义金额</text>
              <view class="tier-amount-row">
                <text class="tier-amount-unit">¥</text>
                <text class="tier-amount-val">{{ customAmountDisplay }}</text>
              </view>
              <view class="tier-bonus-badge custom-badge">
                <text class="bonus-text">最低 ¥0.1</text>
              </view>
            </view>
          </view>

          <!-- 3. 自定义金额展开输入面板 (仅在选中自定义时显示) -->
          <view class="custom-amount-panel" v-if="isCustomTier">
            <view class="custom-panel-head">
              <text class="custom-panel-title">输入储值金额</text>
              <text class="custom-panel-sub">最低 0.1 元 · 支持小数</text>
            </view>

            <view class="custom-input-box">
              <text class="custom-input-symbol">¥</text>
              <input
                class="custom-real-input"
                type="digit"
                placeholder="0.10"
                placeholder-class="custom-placeholder"
                v-model="customInputVal"
                @input="handleCustomInput"
              />
              <view class="custom-clear-btn" v-if="customInputVal" @tap="clearCustomInput">
                <text class="clear-icon">×</text>
              </view>
            </view>

            <!-- 快捷预设金额标签 -->
            <view class="quick-tags-row">
              <view
                v-for="preset in quickPresets"
                :key="preset.val"
                class="quick-pill"
                :class="{ active: customInputVal === preset.val }"
                @tap="setQuickAmount(preset.val)"
              >
                <text class="quick-pill-text">{{ preset.label }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 4. 所选档位礼遇明细 -->
        <view class="section-card">
          <text class="section-card-title">档位专享权益礼遇</text>
          <view class="active-tier-summary">
            <view class="summary-line">
              <text class="line-k">实付充值本金</text>
              <text class="line-v bold">¥{{ formattedPayAmount }} 元</text>
            </view>
            <view class="summary-line" v-if="!isCustomTier && currentBonus > 0">
              <text class="line-k">尊享赠送金额</text>
              <text class="line-v bonus">+¥{{ Number(currentBonus).toLocaleString() }} 元</text>
            </view>
            <view class="summary-line total">
              <text class="line-k bold">实际到账总可用额度</text>
              <text class="line-v total-val">¥{{ formattedTotalArrival }} 元</text>
            </view>
          </view>

          <!-- 礼遇清单 -->
          <view class="tier-benefits-list">
            <view v-for="(b, bIdx) in currentBenefits" :key="bIdx" class="benefit-row">
              <text class="benefit-check">✔</text>
              <text class="benefit-desc">{{ b }}</text>
            </view>
          </view>
        </view>

        <!-- 5. 充值与资金安全保障 -->
        <view class="safety-box">
          <text class="safety-title">创専私享 · 资金与服务保障</text>
          <text class="safety-desc">储值资金全程受日本资金决济法及正规对公账户严格保护，随用随扣，全额开具正规发票（可开具日本内阁增值税消费税发票或中国国内企业增值税普通发票）。</text>
        </view>
      </view>
    </scroll-view>

    <!-- 6. 底部固定充值支付操作栏 (带安全区与弹性防穿透) -->
    <view class="topup-bottom-bar">
      <view class="pay-amount-box">
        <text class="pay-amount-label">实付充值总额 (CNY)</text>
        <view class="pay-amount-row">
          <text class="pay-currency">¥</text>
          <text class="pay-num">{{ formattedPayAmount }}</text>
        </view>
      </view>

      <view class="pay-action-buttons">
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

// 自定义充值金额相关
const isCustomTier = computed(() => selectedTierId.value === 'tier_custom')
const customInputVal = ref<string>('0.1')

// 快捷金额预设
const quickPresets = [
  { label: '0.1 元 (测试体验)', val: '0.1' },
  { label: '1 元', val: '1' },
  { label: '10 元', val: '10' },
  { label: '50 元', val: '50' },
  { label: '100 元', val: '100' },
  { label: '500 元', val: '500' },
]

const customAmountDisplay = computed(() => {
  const num = parseFloat(customInputVal.value)
  if (isNaN(num) || num <= 0) return '任意'
  return num >= 1 ? Number(num).toLocaleString() : num.toString()
})

const getCurrentUserId = () => {
  const user = authApi.getUser()
  return user?.id || user?.username || 'USR-ROOT'
}

// 当前选中的常规档位
const activeStandardTier = computed(() => {
  if (isCustomTier.value) return null
  return tiers.value.find((t) => t.id === selectedTierId.value) || tiers.value[0] || null
})

// 当前实付金额数值
const currentAmountNum = computed(() => {
  if (isCustomTier.value) {
    const n = parseFloat(customInputVal.value)
    return isNaN(n) ? 0 : n
  }
  return activeStandardTier.value?.amount || 0
})

// 格式化的实付总额
const formattedPayAmount = computed(() => {
  const num = currentAmountNum.value
  if (num < 1 && num > 0) return num.toString()
  return Number(num).toLocaleString()
})

// 当前赠送金额数值
const currentBonus = computed(() => {
  if (isCustomTier.value) return 0
  return activeStandardTier.value?.bonus || 0
})

// 实际到账总额
const formattedTotalArrival = computed(() => {
  const total = currentAmountNum.value + currentBonus.value
  if (total < 1 && total > 0) return total.toString()
  return Number(total).toLocaleString()
})

// 权益列表
const currentBenefits = computed(() => {
  if (isCustomTier.value) {
    return [
      '全程享受创専 1对1 专属出行管家中文保障',
      '日本正规交省绿牌商业资质车队随心预约',
      '全额开具正规发票（中日双向税务合规发票）',
      '储值本金永久有效，支持按需随时预约',
    ]
  }
  return (
    activeStandardTier.value?.benefits || [
      '1对1 专属管家 24 小时行程在线响应',
      '全线日元实时汇率锁价与透明结算',
      '日本交省正规绿牌商业营运车队保障',
    ]
  )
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
        // 默认选择 100 元体验档或第一档
        const defaultTier = tRes.find((t) => t.id === 'tier_100') || tRes[0]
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

const selectCustomTier = () => {
  selectedTierId.value = 'tier_custom'
  if (!customInputVal.value) {
    customInputVal.value = '0.1'
  }
}

const handleCustomInput = (e: any) => {
  const val = e.detail?.value || ''
  customInputVal.value = val
}

const clearCustomInput = () => {
  customInputVal.value = ''
}

const setQuickAmount = (val: string) => {
  customInputVal.value = val
}

// 发起充值
const handleInitiateTopup = async () => {
  if (isProcessing.value) return

  // 1. 金额校验
  const amountToPay = currentAmountNum.value
  if (isNaN(amountToPay) || amountToPay < 0.1) {
    uni.showToast({
      title: '最低充值金额为 0.1 元',
      icon: 'none',
      duration: 2000,
    })
    return
  }

  // 2. 游客拦截门禁：游客没有充值功能，必须先绑定手机号
  const user = authApi.getUser()
  const isGuest = user?.isGuest || wallet.value?.isGuest || false
  if (isGuest) {
    uni.showModal({
      title: '需绑定手机号',
      content: '您当前为游客体验身份，根据实名安全要求，会员储值充值前需前往【我的】页面授权绑定手机号升级为正式会员。',
      confirmText: '去绑定',
      cancelText: '稍后',
      success: (modalRes) => {
        if (modalRes.confirm) {
          uni.switchTab({ url: '/pages/profile/index' })
        }
      },
    })
    return
  }

  isProcessing.value = true

  try {
    const uid = user?.id || user?.userId || getCurrentUserId()
    const openid = user?.openid || wallet.value?.openid || ''

    const tierIdPayload = isCustomTier.value ? 'tier_custom' : activeStandardTier.value?.id || 'tier_custom'

    // 3. 创建充值单并获取微信支付参数 (后端支持 tier_custom 及 0.1 元起充)
    const rechargeRes = await walletApi.createRecharge(
      {
        tierId: tierIdPayload,
        amount: amountToPay,
        paymentMethod: 'wechat_pay',
        openid,
        useRealPay: true,
      },
      uid,
    )

    const orderNo = rechargeRes.orderNo || `REC-${Date.now()}`

    // 4. 如果返回了真实微信支付参数 (微信小程序端调起微信支付原生收银台)
    if (rechargeRes.payParams && !rechargeRes.isMock) {
      // #ifdef MP-WEIXIN
      uni.requestPayment({
        provider: 'wxpay',
        timeStamp: rechargeRes.payParams.timeStamp,
        nonceStr: rechargeRes.payParams.nonceStr,
        package: rechargeRes.payParams.package,
        signType: rechargeRes.payParams.signType || 'RSA',
        paySign: rechargeRes.payParams.paySign,
        success: async () => {
          uni.showLoading({ title: '正在核销入账...' })
          try {
            await walletApi.syncOrderStatus(orderNo)
          } catch (syncErr) {
            console.warn('同步订单状态异常:', syncErr)
          }
          uni.hideLoading()

          uni.showToast({
            title: '微信支付成功！已实时入账',
            icon: 'success',
            duration: 2000,
          })

          await loadData()
          uni.$emit('wallet-updated')

          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        },
        fail: (payErr: any) => {
          console.warn('微信支付取消或失败:', payErr)
          if (String(payErr?.errMsg).includes('cancel')) {
            uni.showToast({ title: '已取消支付', icon: 'none' })
          } else {
            uni.showToast({ title: payErr?.errMsg || '支付未完成', icon: 'none' })
          }
        },
        complete: () => {
          isProcessing.value = false
        },
      })
      return
      // #endif
    }

    // 5. 浏览器 H5 或测试收银台降级体验
    const tierNameDisplay = isCustomTier.value ? '自定义充值' : activeStandardTier.value?.name || '会员充值'
    uni.showModal({
      title: '微信支付确认',
      content: `充值档位：${tierNameDisplay}\n实付金额：¥${amountToPay} 元\n实际到账：¥${amountToPay + currentBonus.value} 元\n\n点击【确认支付】完成支付体验。`,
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

          await loadData()
          uni.$emit('wallet-updated')

          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }
      },
    })
  } catch (error: any) {
    console.error('发起充值失败:', error)
    uni.showToast({ title: error?.message || '发起支付失败', icon: 'none' })
  } finally {
    isProcessing.value = false
  }
}
</script>

<style scoped>
.zen-topup-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  height: 100vh;
  background: #F8F8F7;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.topup-scroll {
  flex: 1;
  height: 100%;
}

.topup-content {
  padding: 16px 16px calc(115px + env(safe-area-inset-bottom)) 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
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
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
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
  box-sizing: border-box;
}

.tier-card.selected {
  background: #FFFFFF;
  border-color: #111111;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.tier-card-custom {
  border-style: dashed;
}

.tier-card-custom.selected {
  border-style: solid;
  border-color: #111111;
  background: #FAFAFA;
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

.tier-tag-pill.custom-tag {
  background: #333333;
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

.tier-bonus-badge.custom-badge {
  background: #444444;
}

.bonus-text {
  font-size: 10px;
  font-weight: 700;
  color: #FFFFFF;
}

/* 3. 自定义金额展开输入面板 */
.custom-amount-panel {
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 4px;
}

.custom-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.custom-panel-title {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.custom-panel-sub {
  font-size: 11px;
  color: #888888;
}

.custom-input-box {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1.5px solid #111111;
  border-radius: 8px;
  padding: 8px 12px;
  gap: 8px;
}

.custom-input-symbol {
  font-size: 18px;
  font-weight: 800;
  color: #111111;
}

.custom-real-input {
  flex: 1;
  font-size: 18px;
  font-weight: 700;
  color: #111111;
  height: 28px;
}

.custom-placeholder {
  color: #BBBBBB;
  font-weight: 400;
  font-size: 14px;
}

.custom-clear-btn {
  padding: 4px 8px;
  cursor: pointer;
}

.clear-icon {
  font-size: 16px;
  color: #888888;
}

.quick-tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.quick-pill {
  background: #FFFFFF;
  border: 1px solid #D8D8D6;
  border-radius: 6px;
  padding: 4px 10px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.quick-pill.active {
  background: #111111;
  border-color: #111111;
}

.quick-pill-text {
  font-size: 11px;
  color: #333333;
}

.quick-pill.active .quick-pill-text {
  color: #FFFFFF;
  font-weight: 600;
}

/* 4. 档位礼遇明细 */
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

/* 5. 安全说明 */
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

/* 6. 底部固定操作条 (全面适配 iPhone 虚拟底条及各端) */
.topup-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  border-top: 1px solid #EBEBEA;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  padding-bottom: calc(12px + constant(safe-area-inset-bottom));
  min-height: 64px;
  box-sizing: border-box;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.06);
  z-index: 100;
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
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.pay-num {
  font-size: 20px;
  font-weight: 800;
  color: #111111;
}

.pay-action-buttons {
  display: flex;
  gap: 8px;
}

.btn-topup-main {
  padding: 10px 24px;
  background: #111111;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s ease;
}

.btn-topup-main:active {
  opacity: 0.85;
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
