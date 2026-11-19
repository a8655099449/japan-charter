<template>
  <view class="zen-booking-page">
    <view class="booking-content">
        <!-- 1. 所选包车产品信息卡片 -->
        <view class="product-summary-card" v-if="product.id">
          <image class="summary-thumb" :src="product.coverImage" mode="aspectFill" />
          <view class="summary-info">
            <text class="summary-title">{{ product.title }}</text>
            <view class="summary-meta-row">
              <text class="summary-city">{{ product.destinationCity }}</text>
              <text class="summary-type">10小时日租包车</text>
            </view>
            <view class="summary-price-row">
              <text class="summary-price-num">¥{{ Number(product.memberPrice || product.originalPrice).toLocaleString() }}</text>
              <text class="summary-vip-pill" v-if="hasUserDiscount">{{ userDiscountText }}</text>
            </view>
          </view>
        </view>

        <!-- 2. 行程预订表单 -->
        <view class="form-card">
          <text class="form-card-title">出行信息确认</text>

          <!-- 出行日期 -->
          <view class="form-group">
            <text class="form-label">出行日期</text>
            <picker mode="date" :value="formData.date" :start="startDate" @change="onDateChange">
              <view class="form-picker-val">
                <text class="val-text">{{ formData.date || '请选择用车日期' }}</text>
                <text class="arrow-text">›</text>
              </view>
            </picker>
          </view>

          <!-- 乘车人数 -->
          <view class="form-group">
            <text class="form-label">乘车人数</text>
            <view class="stepper-row">
              <view class="step-btn" @tap="changePassengers(-1)">-</view>
              <text class="step-val">{{ formData.passengers }} 位贵宾</text>
              <view class="step-btn" @tap="changePassengers(1)">+</view>
            </view>
          </view>

          <!-- 接驾地点 -->
          <view class="form-group">
            <text class="form-label">接驾上车酒店/地点</text>
            <input
              class="form-input"
              v-model="formData.pickupLocation"
              placeholder="例如：东京半岛酒店 / 银座凯悦尚萃大堂"
            />
          </view>

          <!-- 送达目的地 -->
          <view class="form-group">
            <text class="form-label">送达返抵酒店/地点</text>
            <input
              class="form-input"
              v-model="formData.dropoffLocation"
              placeholder="例如：成田机场 / 返抵市区同酒店"
            />
          </view>

          <!-- 指定金牌司导 (可选) -->
          <view class="form-group">
            <text class="form-label">指定在日金牌司导</text>
            <picker :range="driverOptions" @change="onDriverChange">
              <view class="form-picker-val">
                <text class="val-text">{{ selectedDriverName || '系统优选安排 5 星组长司导' }}</text>
                <text class="arrow-text">›</text>
              </view>
            </picker>
          </view>

          <!-- 行程特殊需求备注 -->
          <view class="form-group no-border">
            <text class="form-label">行程特殊需求与备注</text>
            <textarea
              class="form-textarea"
              v-model="formData.notes"
              :disable-default-padding="true"
              cursor-spacing="50"
              fixed="false"
              placeholder="例如：需要准备1个儿童安全座椅、同行有大件高尔夫球包、希望推荐沿途私汤温泉等"
            ></textarea>
          </view>
        </view>

        <!-- 3. 费用明细与支付抵扣方式 -->
        <view class="form-card">
          <text class="form-card-title">费用结算与支付方式</text>

          <view class="fee-row">
            <text class="fee-label">官方标准资费</text>
            <text class="fee-value">¥{{ originalPrice.toLocaleString() }}</text>
          </view>

          <view class="fee-row" v-if="hasUserDiscount">
            <text class="fee-label">会员充值专享 {{ userDiscountText }} 立减</text>
            <text class="fee-value discount">-¥{{ discountDeductAmount.toLocaleString() }}</text>
          </view>

          <view class="fee-row total">
            <text class="fee-label bold">本次实付金额</text>
            <text class="fee-value total-num">¥{{ payAmount.toLocaleString() }}</text>
          </view>

          <!-- 支付方式选择 -->
          <view class="pay-method-group">
            <text class="pay-method-title">选择支付方式</text>

            <!-- 方式 1: 会员储值账户全额抵扣 -->
            <view
              class="pay-method-option"
              :class="{ selected: payMethod === 'balance', disabled: walletBalance < payAmount }"
              @tap="selectPayMethod('balance')"
            >
              <view class="method-left">
                <view class="radio-circle">
                  <view class="radio-inner" v-if="payMethod === 'balance'"></view>
                </view>
                <view class="method-meta">
                  <view class="method-title-row">
                    <text class="method-title">会员储值余额抵扣</text>
                    <text class="method-badge">推荐 · 秒级确认</text>
                  </view>
                  <text class="method-sub" v-if="walletBalance >= payAmount">
                    当前可用余额：¥{{ walletBalance.toLocaleString() }}（抵扣后剩余 ¥{{ (walletBalance - payAmount).toLocaleString() }}）
                  </text>
                  <text class="method-sub alert" v-else>
                    当前可用余额：¥{{ walletBalance.toLocaleString() }}（余额不足，需在线充值）
                  </text>
                </view>
              </view>
            </view>

            <!-- 方式 2: 微信支付 -->
            <view
              class="pay-method-option"
              :class="{ selected: payMethod === 'wechat' }"
              @tap="selectPayMethod('wechat')"
            >
              <view class="method-left">
                <view class="radio-circle">
                  <view class="radio-inner" v-if="payMethod === 'wechat'"></view>
                </view>
                <view class="method-meta">
                  <view class="method-title-row">
                    <text class="method-title">微信支付 (WeChat Pay)</text>
                    <text class="method-badge wechat">直连官方收银台</text>
                  </view>
                  <text class="method-sub">官方跨境安全直连 · 支持国际信用卡/零钱/储蓄卡</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 底部安全缓冲占位，确保无论任何屏幕都能完整滚至可视区 -->
        <view class="bottom-safe-space"></view>
      </view>

    <!-- 底部固定提交栏 -->
    <view class="booking-bottom-bar">
      <view class="bar-total-info">
        <text class="bar-total-label">应付总额</text>
        <view class="bar-total-row">
          <text class="bar-currency">¥</text>
          <text class="bar-amount">{{ payAmount.toLocaleString() }}</text>
        </view>
      </view>
      <view
        class="bar-submit-btn"
        :class="{ loading: isSubmitting, wechat: payMethod === 'wechat' }"
        @tap="handleSubmitOrder"
      >
        <text class="submit-btn-text">
          {{ isSubmitting ? '正在出单中...' : (payMethod === 'wechat' ? `微信支付 ¥${payAmount.toLocaleString()}` : '确认储值抵扣') }}
        </text>
      </view>
    </view>

    <!-- 下单成功弹窗 -->
    <view class="zen-modal-mask" v-if="showSuccessModal">
      <view class="zen-modal-card">
        <view class="modal-success-icon">✔</view>
        <text class="modal-success-title">预约确认成功！</text>
        <text class="modal-success-order">订单编号：{{ completedOrderNo }}</text>

        <view class="modal-success-detail">
          <text class="detail-row">行程线路：{{ product.title }}</text>
          <text class="detail-row">出行日期：{{ formData.date }}</text>
          <text class="detail-row">乘车人数：{{ formData.passengers }} 位</text>
          <text class="detail-row">结算金额：¥{{ payAmount.toLocaleString() }} (已全额抵扣)</text>
          <text class="detail-row">指派司导：{{ selectedDriverName || '车队调度统筹指派中 (行前24h锁定)' }}</text>
        </view>

        <view class="modal-success-btn-group">
          <view class="btn-modal-action primary" @tap="contactConciergeAfterSuccess">
            <text class="btn-text">联系专属管家确认接驾</text>
          </view>
          <view class="btn-modal-action" @tap="goToOrdersList">
            <text class="btn-text">查看我的行程</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { productsApi, walletApi, marketingApi, authApi } from '../../utils/api'

const product = ref<any>({})
const wallet = ref<any>({})
const driverList = ref<any[]>([])

// 默认日期明天
const tomorrow = new Date()
tomorrow.setDate(tomorrow.getDate() + 1)
const startDate = tomorrow.toISOString().split('T')[0]

const formData = ref({
  date: startDate,
  passengers: 2,
  pickupLocation: '',
  dropoffLocation: '',
  driverId: '',
  notes: '',
})

const selectedDriverName = ref<string>('')
const payMethod = ref<'balance' | 'wechat'>('balance')
const isSubmitting = ref<boolean>(false)

const showSuccessModal = ref<boolean>(false)
const completedOrderNo = ref<string>('')

const driverOptions = computed(() => {
  return ['系统优选安排 5 星组长司导', ...driverList.value.map((d) => `${d.name} (${d.title})`)]
})

const walletBalance = computed(() => Number(wallet.value.balance || 0))

const userDiscountRate = computed(() => {
  const rate = Number(wallet.value?.discountRate)
  if (!isNaN(rate) && rate > 0 && rate < 1.0) {
    return rate
  }
  return 1.0
})

const hasUserDiscount = computed(() => userDiscountRate.value < 1.0)

const userDiscountText = computed(() => {
  if (wallet.value?.discountText) return wallet.value.discountText
  if (hasUserDiscount.value) {
    return `${(userDiscountRate.value * 10).toFixed(1)}折`
  }
  return ''
})

const originalPrice = computed(() => {
  return Number(product.value.originalPrice || 4200)
})

const payAmount = computed(() => {
  const orig = originalPrice.value
  if (hasUserDiscount.value) {
    return Math.round(orig * userDiscountRate.value)
  }
  return orig
})

const discountDeductAmount = computed(() => {
  return Math.max(0, originalPrice.value - payAmount.value)
})

onLoad(async (query: any) => {
  // 加载司导
  try {
    const drvs = await marketingApi.getDrivers(false)
    if (Array.isArray(drvs)) driverList.value = drvs
  } catch (e) {}

  if (query?.driverId && query?.driverName) {
    formData.value.driverId = query.driverId
    selectedDriverName.value = decodeURIComponent(query.driverName)
  }

  // 加载线路
  if (query?.id) {
    try {
      const p = await productsApi.getProductById(query.id)
      if (p) product.value = p
    } catch (e) {}
  } else {
    // 默认获取第一条
    try {
      const list = await productsApi.getProducts({ status: 'active' })
      if (Array.isArray(list) && list.length > 0) {
        product.value = list[0]
      }
    } catch (e) {}
  }

  // 加载钱包
  loadWallet()
})

const getCurrentUserId = () => {
  const user = authApi.getUser()
  return user?.id || user?.username || 'USR-ROOT'
}

const loadWallet = async () => {
  try {
    const uid = getCurrentUserId()
    const w = await walletApi.getWallet(uid)
    if (w) {
      wallet.value = w
      // 充值返回后若余额充足，自动切换为会员储值抵扣
      if (Number(w.balance || 0) >= payAmount.value) {
        payMethod.value = 'balance'
      }
    }
  } catch (e) {
    console.error('加载钱包余额失败:', e)
  }
}

onShow(() => {
  loadWallet()
})

onMounted(() => {
  uni.$on('wallet-updated', loadWallet)
})

onUnmounted(() => {
  uni.$off('wallet-updated', loadWallet)
})

const onDateChange = (e: any) => {
  formData.value.date = e.detail.value
}

const changePassengers = (delta: number) => {
  const current = formData.value.passengers + delta
  if (current >= 1 && current <= 6) {
    formData.value.passengers = current
  }
}

const onDriverChange = (e: any) => {
  const index = e.detail.value
  if (index === 0) {
    formData.value.driverId = ''
    selectedDriverName.value = ''
  } else {
    const d = driverList.value[index - 1]
    if (d) {
      formData.value.driverId = d.id
      selectedDriverName.value = d.name
    }
  }
}

const selectPayMethod = (method: 'balance' | 'wechat') => {
  if (method === 'balance' && walletBalance.value < payAmount.value) {
    uni.showModal({
      title: '储值余额不足',
      content: `当前可用储值余额为 ¥${walletBalance.value.toLocaleString()}，应付金额为 ¥${payAmount.value.toLocaleString()}。是否前往会员中心进行充值？`,
      confirmText: '立即充值',
      success: (res) => {
        if (res.confirm) {
          uni.navigateTo({ url: '/pages/topup/index' })
        }
      },
    })
    return
  }
  payMethod.value = method
}

// 提交下单
const handleSubmitOrder = async () => {
  if (isSubmitting.value) return

  // 游客拦截门禁：游客没有下单预约功能，必须先绑定手机号
  const user = authApi.getUser()
  const isGuest = user?.isGuest || wallet.value?.isGuest || false
  if (isGuest) {
    uni.showModal({
      title: '需绑定手机号',
      content: '您当前为游客体验身份，根据日本包车营运合规与实名乘车要求，预约包车前需前往【我的】页面授权绑定手机号升级为正式会员。',
      confirmText: '去绑定',
      cancelText: '稍后',
      success: (res) => {
        if (res.confirm) {
          uni.switchTab({ url: '/pages/profile/index' })
        }
      },
    })
    return
  }

  if (!formData.value.pickupLocation.trim()) {
    uni.showToast({ title: '请输入上车接驾酒店或地点', icon: 'none' })
    return
  }

  isSubmitting.value = true
  const orderNo = `ORD-${Date.now().toString().slice(-6)}`

  try {
    const uid = getCurrentUserId()
    if (payMethod.value === 'balance') {
      // 会员余额扣减
      await walletApi.deduct({
        amount: payAmount.value,
        orderNo,
        description: `包车预约 · ${product.value.title || '日本私享包车'}`,
        serviceTitle: `包车预约 · ${product.value.title || '日本私享包车'}`,
        note: `出行日期: ${formData.value.date} · 乘客: ${formData.value.passengers}人 · 接驾: ${formData.value.pickupLocation}`,
      }, uid)

      completedOrderNo.value = orderNo
      saveLocalTripOrder(orderNo)
      showSuccessModal.value = true
      await loadWallet()
      uni.$emit('wallet-updated')
    } else {
      // 微信支付 (真实官方直连，支持小程序原生收银台)
      uni.showLoading({ title: '正在调起微信支付...', mask: true })
      try {
        const user = authApi.getUser()
        const openid = user?.openid || wallet.value?.openid || ''
        const rechargeRes = await walletApi.createRecharge({
          tierId: 'tier_custom',
          amount: payAmount.value,
          paymentMethod: 'wechat_pay',
          openid,
          useRealPay: true,
        }, uid)

        uni.hideLoading()
        const wxOrderNo = rechargeRes.orderNo || orderNo

        // 小程序端调起真实微信支付官方原生收银台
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
              uni.showLoading({ title: '出单确认中...' })
              try {
                await walletApi.syncOrderStatus(wxOrderNo)
              } catch (e) {}
              uni.hideLoading()
              completedOrderNo.value = wxOrderNo
              saveLocalTripOrder(wxOrderNo)
              showSuccessModal.value = true
              await loadWallet()
              uni.$emit('wallet-updated')
            },
            fail: (payErr: any) => {
              if (!payErr?.errMsg?.includes('cancel')) {
                uni.showToast({ title: payErr?.errMsg || '微信支付取消或失败', icon: 'none' })
              }
            },
          })
          return
          // #endif
        }

        // 模拟测试或降级支付
        uni.showModal({
          title: '微信支付确认',
          content: `本次包车服务实付金额 ¥${payAmount.value.toLocaleString()} 元，点击确认完成体验支付。`,
          confirmText: '确认支付',
          cancelText: '取消',
          success: async (modalRes) => {
            if (modalRes.confirm) {
              uni.showLoading({ title: '正在确认订单...' })
              await walletApi.mockPay({ orderNo: wxOrderNo, result: 'success' })
              uni.hideLoading()
              completedOrderNo.value = wxOrderNo
              saveLocalTripOrder(wxOrderNo)
              showSuccessModal.value = true
              await loadWallet()
              uni.$emit('wallet-updated')
            }
          },
        })
      } catch (payErr: any) {
        uni.hideLoading()
        uni.showToast({ title: payErr?.message || '发起支付失败，请稍后重试', icon: 'none' })
      }
    }
  } catch (err: any) {
    console.error('提交订单失败:', err)
  } finally {
    isSubmitting.value = false
  }
}

const contactConciergeAfterSuccess = () => {
  showSuccessModal.value = false
  uni.navigateTo({ url: '/pages/concierge/index' })
}

const saveLocalTripOrder = (no: string) => {
  try {
    const orders = uni.getStorageSync('my_charter_orders') || []
    const newOrder = {
      orderNo: no,
      productId: product.value?.id,
      title: product.value?.title || '定制路线私享日租包车',
      city: product.value?.departureCity || '日本本岛',
      date: formData.value.date,
      passengers: formData.value.passengers,
      luggages: formData.value.luggages,
      pickupLocation: formData.value.pickupLocation,
      vehicleModel: formData.value.vehicleModel || '丰田埃尔法 VIP 7座',
      amount: payAmount.value,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    uni.setStorageSync('my_charter_orders', [newOrder, ...orders.filter((o) => o.orderNo !== no)])
  } catch (e) {}
}

const goToOrdersList = () => {
  showSuccessModal.value = false
  uni.switchTab({ url: '/pages/trips/index' })
}
</script>

<style scoped>
.zen-booking-page {
  min-height: 100vh;
  background: #F8F8F7;
  color: #111111;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", sans-serif;
  box-sizing: border-box;
}

.booking-content {
  padding: 16px 16px calc(100px + env(safe-area-inset-bottom));
  padding-bottom: calc(100px + constant(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-sizing: border-box;
}

.bottom-safe-space {
  height: 24px;
  width: 100%;
}

/* 1. 产品摘要卡片 */
.product-summary-card {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  gap: 12px;
}

.summary-thumb {
  width: 84px;
  height: 84px;
  border-radius: 8px;
  flex-shrink: 0;
}

.summary-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.summary-title {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.35;
  color: #111111;
}

.summary-meta-row {
  display: flex;
  gap: 6px;
}

.summary-city,
.summary-type {
  font-size: 10px;
  color: #666666;
  background: #F8F8F7;
  padding: 1px 5px;
  border-radius: 3px;
}

.summary-price-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.summary-price-num {
  font-size: 15px;
  font-weight: 800;
  color: #111111;
}

.summary-vip-pill {
  font-size: 9px;
  background: #111111;
  color: #FFFFFF;
  padding: 1px 5px;
  border-radius: 3px;
}

/* 2. 表单卡片 */
.form-card {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-card-title {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
  border-left: 3px solid #111111;
  padding-left: 8px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-bottom: 1px solid #F3F4F6;
  padding-bottom: 12px;
}

.form-group.no-border {
  border-bottom: none;
  padding-bottom: 0;
}

.form-label {
  font-size: 11px;
  font-weight: 600;
  color: #666666;
}

.form-picker-val {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #F8F8F7;
  border-radius: 6px;
}

.val-text {
  font-size: 13px;
  color: #111111;
}

.arrow-text {
  font-size: 16px;
  color: #888888;
}

.stepper-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 6px 0;
}

.step-btn {
  width: 32px;
  height: 32px;
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}

.step-val {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
  min-width: 70px;
  text-align: center;
}

.form-input {
  height: 38px;
  background: #F8F8F7;
  border-radius: 6px;
  padding: 0 12px;
  font-size: 12px;
  color: #111111;
}

.form-textarea {
  height: 70px;
  background: #F8F8F7;
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 12px;
  color: #111111;
  width: 100%;
  box-sizing: border-box;
}

/* 费用明细 */
.fee-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #555555;
}

.fee-row.total {
  border-top: 1px dashed #EBEBEA;
  padding-top: 10px;
  margin-top: 4px;
}

.fee-label.bold {
  font-weight: 700;
  color: #111111;
  font-size: 13px;
}

.fee-value.discount {
  color: #10B981;
  font-weight: 600;
}

.fee-value.total-num {
  font-size: 18px;
  font-weight: 800;
  color: #111111;
}

/* 支付方式 */
.pay-method-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
}

.pay-method-title {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.pay-method-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pay-method-option.selected {
  background: #FFFFFF;
  border-color: #111111;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.pay-method-option.disabled {
  opacity: 0.6;
}

.method-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.radio-circle {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1.5px solid #888888;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pay-method-option.selected .radio-circle {
  border-color: #111111;
}

.radio-inner {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #111111;
}

.method-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.method-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.method-title {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.method-badge.wechat {
  background: #E8F8EE;
  color: #07C160;
  font-weight: 600;
}

.method-badge {
  font-size: 9px;
  background: #111111;
  color: #FFFFFF;
  padding: 1px 5px;
  border-radius: 3px;
}

.method-sub {
  font-size: 10px;
  color: #666666;
}

.method-sub.alert {
  color: #EF4444;
}

/* 底部操作条 (防透底、防挤压、带安全区垫高) */
.booking-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  min-height: 64px;
  background: #FFFFFF;
  border-top: 1px solid #EBEBEA;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  padding-bottom: calc(12px + constant(safe-area-inset-bottom));
  box-sizing: border-box;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.06);
  z-index: 999;
}

.bar-total-info {
  display: flex;
  flex-direction: column;
}

.bar-total-label {
  font-size: 11px;
  color: #888888;
}

.bar-total-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.bar-currency {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.bar-amount {
  font-size: 20px;
  font-weight: 800;
  color: #111111;
}

.bar-submit-btn {
  padding: 12px 20px;
  background: #111111;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.bar-submit-btn.wechat {
  background: #07C160;
}

.bar-submit-btn.loading {
  opacity: 0.7;
}

.submit-btn-text {
  font-size: 14px;
  font-weight: 700;
  color: #FFFFFF;
}

/* 成功弹窗 */
.zen-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 1000;
}

.zen-modal-card {
  width: 100%;
  max-width: 320px;
  background: #FFFFFF;
  border-radius: 14px;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.modal-success-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #111111;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 700;
}

.modal-success-title {
  font-size: 16px;
  font-weight: 700;
  color: #111111;
}

.modal-success-order {
  font-size: 11px;
  color: #888888;
}

.modal-success-detail {
  width: 100%;
  background: #F8F8F7;
  border-radius: 8px;
  padding: 12px;
  margin: 6px 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
}

.detail-row {
  font-size: 11px;
  color: #444444;
  line-height: 1.4;
}

.modal-success-btn-group {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 6px;
}

.btn-modal-action {
  width: 100%;
  padding: 10px 0;
  border: 1px solid #111111;
  border-radius: 6px;
  background: #FFFFFF;
  cursor: pointer;
}

.btn-modal-action.primary {
  background: #111111;
}

.btn-modal-action .btn-text {
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.btn-modal-action.primary .btn-text {
  color: #FFFFFF;
}
</style>
