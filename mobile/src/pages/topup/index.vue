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
            <text class="pill-item highlight">{{ currentTierBadgeText }}</text>
            <text class="pill-item">纯本金储值 · 消费按单抵扣</text>
          </view>
        </view>

        <!-- 2. VIP 会籍成长阶梯与差额晋升提示卡片 -->
        <view class="vip-roadmap-card">
          <view class="roadmap-head">
            <view class="roadmap-head-left">
              <text class="roadmap-tag">会籍阶梯</text>
              <text class="current-level-name">当前：{{ currentVipLevel ? currentVipLevel.tierName : (wallet.tierName || '普通会员') }}</text>
            </view>
            <text class="recharged-total-text">累计已储值 ¥{{ userTotalRecharged.toLocaleString() }}</text>
          </view>

          <!-- 差额晋升动态提示横幅 -->
          <view class="upgrade-gap-banner" :class="{ 'max-level': !nextVipLevel }">
            <view class="gap-icon-wrap">
              <image class="linear-crown-icon" :src="linearCrown" mode="aspectFit" />
            </view>
            <view class="gap-text-box">
              <template v-if="nextVipLevel">
                <text class="gap-lead-text">
                  距离晋升<text class="highlight-level">【{{ nextVipLevel.tierName }}】</text>还差
                  <text class="gap-amount">¥{{ amountNeededForNext.toLocaleString() }}</text>
                </text>
                <text class="gap-benefit-text">升级立享{{ nextVipLevel.discountText }} · {{ nextVipLevel.couponText }}</text>
              </template>
              <template v-else>
                <text class="gap-lead-text">您已荣登最高【黑金卡 VIP】会籍</text>
                <text class="gap-benefit-text">年度名流尊享 8 折顶级特权已全量生效</text>
              </template>
            </view>
          </view>

          <!-- 五大会籍阶梯成长进度条 -->
          <view class="level-stepper-wrap">
            <view class="step-line-bg">
              <view class="step-line-fill" :style="{ width: progressPercent + '%' }"></view>
            </view>
            <view class="stepper-nodes">
              <view
                v-for="node in LADDER_NODES"
                :key="node.level"
                class="step-node"
                :class="{
                  active: userTotalRecharged >= node.minAmount,
                  current: currentVipLevel ? currentVipLevel.level === node.level : node.level === 0,
                  target: nextVipLevel && nextVipLevel.level === node.level
                }"
              >
                <view class="node-dot">
                  <text class="dot-check" v-if="userTotalRecharged >= node.minAmount && node.level > 0">✓</text>
                  <text class="dot-start" v-else-if="node.level === 0">●</text>
                  <text class="dot-num" v-else>{{ node.level }}</text>
                </view>
                <text class="node-name">{{ node.shortName }}</text>
                <text class="node-price">¥{{ node.minAmount }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 3. 储值档位选择 -->
        <view class="section-card">
          <view class="section-card-title-row">
            <text class="section-card-title">请选择储值尊享档位</text>
            <text class="section-tip">实时到账 · 达标即刻升降级</text>
          </view>

          <!-- 档位网格 (VIP 会籍标准档 + 自由充) -->
          <view class="tiers-grid">
            <view
              v-for="tier in displayTiers"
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
              <view class="tier-bonus-badge custom-badge" v-if="tier.discountBadge">
                <text class="bonus-text">{{ tier.discountBadge }}</text>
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

          <!-- 4. 自定义金额展开输入面板 -->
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

        <!-- 5. 预计升级礼遇与所选档位明细 -->
        <view class="section-card">
          <text class="section-card-title">档位专享权益明细</text>

          <!-- 充值预测升级高亮横幅 -->
          <view class="projected-tip-card">
            <view class="projected-title-row">
              <text class="projected-label">充值后会籍预计：</text>
              <text class="projected-tier-tag">{{ projectedVipLevel ? projectedVipLevel.tierName : '标准会员' }}</text>
              <text class="projected-discount-tag">{{ projectedVipLevel ? projectedVipLevel.discountText : '标准费率' }}</text>
            </view>
            <text class="projected-sub">本次充值 ¥{{ formattedPayAmount }}，充值后累计储值达 ¥{{ projectedTotalAmount.toLocaleString() }} 元</text>
          </view>

          <view class="active-tier-summary">
            <view class="summary-line">
              <text class="line-k">实付储值金额</text>
              <text class="line-v bold">¥{{ formattedPayAmount }} 元</text>
            </view>
            <view class="summary-line total">
              <text class="line-k bold">实际到账可用余额</text>
              <text class="line-v total-val">¥{{ formattedPayAmount }} 元</text>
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

        <!-- 6. 充值与资金安全保障 -->
        <view class="safety-box">
          <text class="safety-title">创専私享 · 资金与服务保障</text>
          <text class="safety-desc">储值资金全程受日本资金决济法及正规对公账户严格保护，随用随扣，全额开具正规发票（可开具日本内阁增值税消费税发票或中国国内企业增值税普通发票）。</text>
        </view>
      </view>
    </scroll-view>

    <!-- 7. 底部固定充值支付操作栏 -->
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

const linearCrown = '/static/icons/crown.png'

const wallet = ref<any>({})
const selectedTierId = ref<string>('tier_vip_699')
const isProcessing = ref<boolean>(false)

// VIP 四大会籍阶梯定义
interface VipLevelDef {
  level: number
  tierName: string
  shortName: string
  minAmount: number
  discount: number
  discountText: string
  couponText: string
}

interface LadderNode {
  level: number
  shortName: string
  tierName: string
  minAmount: number
}

const LADDER_NODES: LadderNode[] = [
  { level: 0, shortName: '正式', tierName: '正式会员', minAmount: 0 },
  { level: 1, shortName: '白银', tierName: '尊享白银卡', minAmount: 1000 },
  { level: 2, shortName: '黄金', tierName: '尊享黄金卡', minAmount: 5000 },
  { level: 3, shortName: '黑金', tierName: '尊享黑金卡', minAmount: 10000 },
  { level: 4, shortName: '名流', tierName: '极上名流卡', minAmount: 50000 },
]

const VIP_LEVELS: VipLevelDef[] = [
  {
    level: 1,
    tierName: '尊享白银卡',
    shortName: '白银',
    minAmount: 1000,
    discount: 0.95,
    discountText: '全单 95 折',
    couponText: '直享 95 折',
  },
  {
    level: 2,
    tierName: '尊享黄金卡',
    shortName: '黄金',
    minAmount: 5000,
    discount: 0.92,
    discountText: '全单 92 折',
    couponText: '直享 92 折',
  },
  {
    level: 3,
    tierName: '尊享黑金卡',
    shortName: '黑金',
    minAmount: 10000,
    discount: 0.88,
    discountText: '全单 88 折',
    couponText: '直享 88 折',
  },
  {
    level: 4,
    tierName: '极上名流卡',
    shortName: '名流',
    minAmount: 50000,
    discount: 0.80,
    discountText: '全单 8 折',
    couponText: '直享 8 折',
  },
]

// 统一标准充值档位 (真实对接后端国交省会员折扣阶梯)
const displayTiers = [
  {
    id: 'tier_1000',
    name: '尊享白银档',
    amount: 1000,
    tag: '直升白银',
    discountBadge: '全单 95 折',
    benefits: [
      '直升创専 · 尊享白银会籍',
      '全单专享 95 折包车与接送机优惠',
      '1对1 专属出行管家中文保障',
      '日本国交省正规绿牌营运商业车队保障',
    ],
  },
  {
    id: 'tier_5000',
    name: '尊享黄金档',
    amount: 5000,
    tag: '主流热荐',
    discountBadge: '全单 92 折',
    benefits: [
      '直升创専 · 尊享黄金会籍（主流首选）',
      '全单专享 92 折包车特惠',
      '专属金牌组长司导优先调度与中文服务',
      '丰田埃尔法 VIP 优先派车保障',
    ],
  },
  {
    id: 'tier_10000',
    name: '尊享黑金档',
    amount: 10000,
    tag: '尊荣黑金',
    discountBadge: '全单 88 折',
    benefits: [
      '直升创専 · 尊享黑金 VIP 会籍',
      '全单尊享 88 折深度折扣特惠',
      '成田/羽田/关西机场专属快速礼遇',
      '丰田埃尔法 VIP / 雷克萨斯优先保派',
    ],
  },
  {
    id: 'tier_50000',
    name: '极上名流档',
    amount: 50000,
    tag: '年度名流',
    discountBadge: '全单 8 折',
    benefits: [
      '直升创専 · 顶级名流会籍',
      '年度全单全线 8 折最高特权',
      '稀缺米其林怀石料亭免费协约预订',
      '顶配雷克萨斯 LM500h / 丰田世纪专属调度',
    ],
  },
]

// 自定义充值金额相关
const isCustomTier = computed(() => selectedTierId.value === 'tier_custom')
const customInputVal = ref<string>('0.1')

// 快捷金额预设 (真实对齐国交省会员折扣门槛)
const quickPresets = [
  { label: '0.1 元 (测试体验)', val: '0.1' },
  { label: '100 元 (测试)', val: '100' },
  { label: '1,000 元 (白银95折)', val: '1000' },
  { label: '5,000 元 (黄金92折)', val: '5000' },
  { label: '10,000 元 (黑金88折)', val: '10000' },
  { label: '50,000 元 (名流8折)', val: '50000' },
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

// 累计充值总额
const userTotalRecharged = computed(() => Number(wallet.value?.totalRecharged || 0))

// 当前所处的 VIP 等级
const currentVipLevel = computed(() => {
  const recharged = userTotalRecharged.value
  let matched: VipLevelDef | null = null
  for (const lvl of VIP_LEVELS) {
    if (recharged >= lvl.minAmount) {
      matched = lvl
    }
  }
  return matched
})

// 下一个目标等级
const nextVipLevel = computed(() => {
  const recharged = userTotalRecharged.value
  return VIP_LEVELS.find((lvl) => lvl.minAmount > recharged) || null
})

// 升级所需差额
const amountNeededForNext = computed(() => {
  if (!nextVipLevel.value) return 0
  return Math.max(0, nextVipLevel.value.minAmount - userTotalRecharged.value)
})

// 进度条百分比 (0 - 100)
const progressPercent = computed(() => {
  const total = userTotalRecharged.value
  if (total <= 0) return 0
  if (total >= 9999) return 100
  if (total >= 1999) {
    return 75 + ((total - 1999) / (9999 - 1999)) * 25
  }
  if (total >= 699) {
    return 50 + ((total - 699) / (1999 - 699)) * 25
  }
  if (total >= 399) {
    return 25 + ((total - 399) / (699 - 399)) * 25
  }
  return Math.min(25, (total / 399) * 25)
})

// 当前选中的常规档位
const activeStandardTier = computed(() => {
  if (isCustomTier.value) return null
  return displayTiers.find((t) => t.id === selectedTierId.value) || displayTiers[1] || displayTiers[0]
})

// 当前实付金额数值
const currentAmountNum = computed(() => {
  if (isCustomTier.value) {
    const n = parseFloat(customInputVal.value)
    return isNaN(n) ? 0 : n
  }
  return activeStandardTier.value?.amount || 0
})

// 充值后的预测累计充值总额
const projectedTotalAmount = computed(() => {
  return userTotalRecharged.value + currentAmountNum.value
})

// 充值后的预测 VIP 等级
const projectedVipLevel = computed(() => {
  const projected = projectedTotalAmount.value
  let matched: VipLevelDef | null = null
  for (const lvl of VIP_LEVELS) {
    if (projected >= lvl.minAmount) {
      matched = lvl
    }
  }
  return matched
})

// 当前徽章文案
const currentTierBadgeText = computed(() => {
  if (wallet.value?.hasDiscount && wallet.value?.discountText) {
    return `已激活全单 ${wallet.value.discountText} 专享折扣`
  }
  if (currentVipLevel.value) {
    return `当前【${currentVipLevel.value.tierName}】专享 ${currentVipLevel.value.discountText}`
  }
  return '充值即享对应等级会员包车折扣'
})

// 格式化的实付总额
const formattedPayAmount = computed(() => {
  const num = currentAmountNum.value
  if (num < 1 && num > 0) return num.toString()
  return Number(num).toLocaleString()
})

// 权益列表
const currentBenefits = computed(() => {
  if (isCustomTier.value) {
    return [
      '全程享受创専 1对1 专属出行管家中文保障',
      '日本正规交省绿牌商业资质车队随心预约',
      '全额开具正规发票（中日双向税务合规发票）',
      '储值本金永久有效，支持按需随时预约',
      '充值累计金额实时计算，自动晋升相应 VIP 会籍',
    ]
  }
  return activeStandardTier.value?.benefits || [
    '1对1 专属管家 24 小时行程在线响应',
    '全线日元实时汇率锁价与透明结算',
    '日本交省正规绿牌商业营运车队保障',
  ]
})

const loadData = async () => {
  try {
    const cachedWallet = uni.getStorageSync('auth_wallet')
    if (cachedWallet && Object.keys(cachedWallet).length > 0) {
      wallet.value = cachedWallet
    }

    const uid = getCurrentUserId()
    const wRes = await walletApi.getWallet(uid)
    if (wRes) {
      wallet.value = wRes
      uni.setStorageSync('auth_wallet', wRes)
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
      uni.requestPayment({
        provider: 'wxpay',
        timeStamp: String(rechargeRes.payParams.timeStamp),
        nonceStr: rechargeRes.payParams.nonceStr,
        package: rechargeRes.payParams.package,
        signType: rechargeRes.payParams.signType || 'RSA',
        paySign: rechargeRes.payParams.paySign,
        success: async () => {
          uni.showLoading({ title: '对账确认中...' })
          try {
            await walletApi.syncOrderStatus(orderNo)
          } catch (e) {}
          uni.hideLoading()
          uni.$emit('wallet-updated')
          await loadData()
          uni.showModal({
            title: '充值成功',
            content: `¥${formattedPayAmount.value} 元已实时到账并计入累计成长值！系统已向您的消息中心推送【储值到账通知】。`,
            confirmText: '查看消息',
            cancelText: '完成',
            confirmColor: '#111111',
            success: (modalRes) => {
              if (modalRes.confirm) {
                uni.switchTab({ url: '/pages/messages/index' })
              }
            },
          })
        },
        fail: (payErr: any) => {
          if (payErr.errMsg && payErr.errMsg.includes('cancel')) {
            uni.showToast({ title: '已取消本次微信充值', icon: 'none' })
          } else {
            uni.showToast({ title: payErr.errMsg || '支付遇到问题，请重试', icon: 'none' })
          }
        },
        complete: () => {
          isProcessing.value = false
        },
      })
      return
    }

    // 5. 测试环境兜底模拟支付
    uni.showModal({
      title: '创専储值收银台 (测试体验)',
      content: `本次充值 ¥${formattedPayAmount.value} 元，是否确认模拟入账？`,
      confirmText: '确认充值',
      cancelText: '取消',
      success: async (confirmRes) => {
        if (confirmRes.confirm) {
          uni.showLoading({ title: '正在入账...' })
          try {
            const payRes = await walletApi.mockPay({ orderNo, result: 'success' })
            uni.hideLoading()
            uni.showToast({
              title: payRes.message || '充值成功！',
              icon: 'success',
              duration: 2500,
            })
            uni.$emit('wallet-updated')
            await loadData()
            uni.showModal({
              title: '充值成功',
              content: `¥${formattedPayAmount.value} 元已实时入账！系统已向您的消息中心推送【储值到账通知】。`,
              confirmText: '查看消息',
              cancelText: '完成',
              confirmColor: '#111111',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  uni.switchTab({ url: '/pages/messages/index' })
                }
              },
            })
          } catch (mockErr: any) {
            uni.hideLoading()
            uni.showToast({ title: mockErr.message || '入账失败', icon: 'none' })
          }
        }
        isProcessing.value = false
      },
    })
  } catch (err: any) {
    isProcessing.value = false
    console.error('发起充值失败:', err)
  }
}
</script>

<style scoped>
.zen-topup-page {
  height: 100vh;
  background-color: #F8F8F7;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.topup-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
}

.topup-content {
  padding: 16px 16px 140px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 1. 余额卡片 */
.current-balance-card {
  background: linear-gradient(135deg, #1C1C1E 0%, #111111 100%);
  border: 1px solid rgba(212, 175, 55, 0.35);
  border-radius: 16px;
  padding: 22px 20px;
  color: #FFFFFF;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
}

.balance-card-sub {
  font-size: 10px;
  letter-spacing: 2px;
  color: #D4AF37;
  font-weight: 600;
  text-transform: uppercase;
}

.balance-card-title {
  font-size: 13px;
  color: #AAAAAA;
  margin-top: 2px;
}

.balance-sum-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-top: 10px;
}

.currency-tag {
  font-size: 22px;
  font-weight: 600;
  color: #D4AF37;
}

.balance-big-val {
  font-size: 38px;
  font-weight: 800;
  letter-spacing: -0.5px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #FFFFFF;
}

.balance-detail-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.pill-item {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  color: #CCCCCC;
}

.pill-item.highlight {
  background: rgba(212, 175, 55, 0.18);
  color: #F1D282;
  border: 1px solid rgba(212, 175, 55, 0.3);
  font-weight: 500;
}

/* 2. VIP 会籍阶梯卡片 */
.vip-roadmap-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 18px 16px;
  border: 1px solid #ECECEC;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
}

.roadmap-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.roadmap-head-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.roadmap-tag {
  font-size: 10px;
  background: #111111;
  color: #D4AF37;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
}

.current-level-name {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.recharged-total-text {
  font-size: 11px;
  color: #888888;
}

.upgrade-gap-banner {
  background: linear-gradient(135deg, #FAF8F5 0%, #F5EFE6 100%);
  border: 1px solid rgba(212, 175, 55, 0.35);
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.upgrade-gap-banner.max-level {
  background: #F3F4F6;
  border-color: #E5E7EB;
}

.gap-icon-wrap {
  width: 32px;
  height: 32px;
  background: #111111;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.linear-crown-icon {
  width: 18px;
  height: 18px;
}

.gap-text-box {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.gap-lead-text {
  font-size: 13px;
  font-weight: 600;
  color: #111111;
}

.highlight-level {
  color: #B8860B;
  font-weight: 700;
}

.gap-amount {
  color: #D97706;
  font-weight: 700;
  margin-left: 2px;
}

.gap-benefit-text {
  font-size: 11px;
  color: #786C56;
}

/* 阶梯进度条 */
.level-stepper-wrap {
  position: relative;
  padding: 8px 10px 4px;
}

.step-line-bg {
  position: absolute;
  top: 18px;
  left: 20px;
  right: 20px;
  height: 3px;
  background: #E5E7EB;
  border-radius: 2px;
  z-index: 1;
}

.step-line-fill {
  height: 100%;
  background: linear-gradient(90deg, #D4AF37 0%, #111111 100%);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.stepper-nodes {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
}

.step-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.node-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #FFFFFF;
  border: 1.5px solid #D1D5DB;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #9CA3AF;
  font-weight: 600;
  transition: all 0.25s ease;
}

.step-node.active .node-dot {
  background: #111111;
  border-color: #D4AF37;
  color: #D4AF37;
}

.step-node.current .node-dot {
  border-color: #D4AF37;
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.25);
}

.step-node.target .node-dot {
  border-color: #D1D5DB;
  color: #6B7280;
}

.dot-start {
  font-size: 10px;
  color: #D4AF37;
}

.dot-check {
  font-size: 12px;
  font-weight: bold;
}

.node-name {
  font-size: 11px;
  font-weight: 600;
  color: #6B7280;
}

.step-node.active .node-name {
  color: #111111;
}

.node-price {
  font-size: 10px;
  color: #9CA3AF;
  font-family: monospace;
}

/* 3. 档位选择区 */
.section-card {
  background: #FFFFFF;
  border-radius: 16px;
  padding: 18px 16px;
  border: 1px solid #ECECEC;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
}

.section-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.section-card-title {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.section-tip {
  font-size: 11px;
  color: #999999;
}

.tiers-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.tier-card {
  position: relative;
  background: #FAFAFA;
  border: 1.5px solid #EEEEEE;
  border-radius: 12px;
  padding: 14px 12px 10px;
  display: flex;
  flex-direction: column;
  transition: all 0.2s ease;
  cursor: pointer;
}

.tier-card.selected {
  background: #FFFFFF;
  border-color: #111111;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}

.tier-tag-pill {
  position: absolute;
  top: -9px;
  right: 10px;
  background: #111111;
  color: #D4AF37;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 10px;
}

.tier-tag-pill.custom-tag {
  background: #4B5563;
  color: #FFFFFF;
}

.tier-name {
  font-size: 12px;
  color: #666666;
  font-weight: 500;
}

.tier-card.selected .tier-name {
  color: #111111;
  font-weight: 700;
}

.tier-amount-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin: 6px 0 8px;
}

.tier-amount-unit {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.tier-amount-val {
  font-size: 22px;
  font-weight: 800;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #111111;
}

.tier-bonus-badge {
  background: rgba(212, 175, 55, 0.12);
  border-radius: 6px;
  padding: 3px 6px;
  width: fit-content;
}

.tier-bonus-badge.custom-badge {
  background: #F3F4F6;
}

.bonus-text {
  font-size: 10px;
  font-weight: 600;
  color: #8C6D1F;
}

.tier-bonus-badge.custom-badge .bonus-text {
  color: #4B5563;
}

/* 自定义输入框 */
.custom-amount-panel {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed #E5E7EB;
}

.custom-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.custom-panel-title {
  font-size: 13px;
  font-weight: 600;
  color: #111111;
}

.custom-panel-sub {
  font-size: 11px;
  color: #9CA3AF;
}

.custom-input-box {
  display: flex;
  align-items: center;
  background: #F9FAFB;
  border: 1px solid #D1D5DB;
  border-radius: 10px;
  padding: 8px 14px;
}

.custom-input-symbol {
  font-size: 20px;
  font-weight: 700;
  color: #111111;
  margin-right: 8px;
}

.custom-real-input {
  flex: 1;
  font-size: 20px;
  font-weight: 700;
  color: #111111;
}

.custom-clear-btn {
  padding: 4px 8px;
  cursor: pointer;
}

.clear-icon {
  font-size: 18px;
  color: #9CA3AF;
}

.quick-tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.quick-pill {
  padding: 4px 10px;
  background: #F3F4F6;
  border-radius: 16px;
  cursor: pointer;
  border: 1px solid transparent;
}

.quick-pill.active {
  background: #111111;
  border-color: #111111;
}

.quick-pill-text {
  font-size: 11px;
  color: #4B5563;
}

.quick-pill.active .quick-pill-text {
  color: #FFFFFF;
}

/* 4. 预测升级卡片 */
.projected-tip-card {
  background: #F8F9FA;
  border-left: 3px solid #111111;
  padding: 10px 12px;
  border-radius: 6px;
  margin: 12px 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.projected-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.projected-label {
  font-size: 12px;
  color: #4B5563;
}

.projected-tier-tag {
  font-size: 11px;
  font-weight: 700;
  background: #111111;
  color: #D4AF37;
  padding: 1px 6px;
  border-radius: 4px;
}

.projected-discount-tag {
  font-size: 11px;
  font-weight: 600;
  color: #B45309;
  background: #FEF3C7;
  padding: 1px 6px;
  border-radius: 4px;
}

.projected-sub {
  font-size: 11px;
  color: #6B7280;
}

.active-tier-summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 1px solid #F3F4F6;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #666666;
}

.summary-line.total {
  font-size: 14px;
  color: #111111;
  margin-top: 4px;
}

.line-v.bold {
  font-weight: 600;
  color: #111111;
}

.total-val {
  font-size: 16px;
  font-weight: 800;
  color: #111111;
}

/* 礼遇清单 */
.tier-benefits-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.benefit-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.benefit-check {
  font-size: 11px;
  color: #10B981;
  font-weight: bold;
  line-height: 1.5;
}

.benefit-desc {
  font-size: 12px;
  color: #4B5563;
  line-height: 1.4;
}

/* 5. 安全保障 */
.safety-box {
  padding: 12px 14px;
  background: #F3F4F6;
  border-radius: 10px;
}

.safety-title {
  font-size: 11px;
  font-weight: 700;
  color: #374151;
  display: block;
  margin-bottom: 4px;
}

.safety-desc {
  font-size: 10px;
  color: #6B7280;
  line-height: 1.5;
}

/* 6. 底部固定支付栏 */
.topup-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  border-top: 1px solid #EBEBEA;
  padding: 12px 20px calc(12px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.05);
  z-index: 99;
}

.pay-amount-label {
  font-size: 10px;
  color: #888888;
  display: block;
}

.pay-amount-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.pay-currency {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.pay-num {
  font-size: 22px;
  font-weight: 800;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #111111;
}

.btn-topup-main {
  background: #111111;
  border-radius: 24px;
  padding: 12px 28px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: opacity 0.2s;
}

.btn-topup-main.loading {
  opacity: 0.7;
}

.btn-topup-text {
  font-size: 14px;
  font-weight: 600;
  color: #FFFFFF;
}
</style>
