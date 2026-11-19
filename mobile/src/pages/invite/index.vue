<template>
  <view class="zen-invite-page">
    <!-- 加载中 -->
    <view class="loading-wrap" v-if="loading">
      <view class="loading-spinner"></view>
      <text class="loading-text">正在调取会员会籍档案...</text>
    </view>

    <view class="invite-content-container" v-else>
      <!-- 1. 顶部尊荣品牌横幅 -->
      <view class="invite-hero-banner">
        <view class="hero-brand-row">
          <text class="hero-brand-en">MIYABI JAPAN VIP CHARTER</text>
          <view class="hero-vip-badge">
            <view class="pulse-dot"></view>
            <text class="vip-badge-txt">会员专属通道</text>
          </view>
        </view>
        <text class="hero-main-title">会员邀请与专属返佣中心</text>
        <text class="hero-sub-title">
          日本国土交通省正规绿牌车队 · 邀请好友注册开卡，好友享全单折扣，您享高额出行返佣！
        </text>
      </view>

      <!-- 2. 【核心大盘】我的邀请与返佣总览 (根据用户反馈要求全新升级) -->
      <view class="commission-dashboard-card">
        <view class="dash-card-header">
          <view class="dash-title-box">
            <image class="dash-crown-icon" :src="linearCrown" mode="aspectFit" />
            <text class="dash-main-title">我的邀请与返佣收益</text>
          </view>
          <view class="dash-rate-badge">
            <text class="dash-rate-txt">后台返佣比例 {{ inviteProfile.commissionRatePercent || 10 }}%</text>
          </view>
        </view>

        <!-- 核心统计大指标 -->
        <view class="dash-stats-grid">
          <!-- 统计 1：我邀请的会员数 -->
          <view class="stat-cell">
            <text class="stat-label">我邀请的会员数</text>
            <view class="stat-val-row">
              <text class="stat-num highlight">{{ inviteProfile.inviteCount || 0 }}</text>
              <text class="stat-unit">位会员</text>
            </view>
            <text class="stat-sub-tip">已成功绑定会籍</text>
          </view>

          <!-- 统计 2：我的佣金 -->
          <view class="stat-cell border-left">
            <text class="stat-label">我的累计返佣佣金</text>
            <view class="stat-val-row">
              <text class="stat-currency">¥</text>
              <text class="stat-num gold">{{ formatMoney(inviteProfile.totalCommission) }}</text>
            </view>
            <text class="stat-sub-tip">会员消费即时提成</text>
          </view>
        </view>

        <!-- 返佣业务规则说明条 (严格符合用户指示：佣金为会员真实消费金额，比例由后台设置，如真实消费100元，有10元佣金即10%) -->
        <view class="commission-rule-box">
          <view class="rule-icon-circle">◈</view>
          <view class="rule-text-content">
            <text class="rule-title">返佣规则与结算说明：</text>
            <text class="rule-desc">
              佣金按受邀会员的<text class="bold">真实消费金额</text>计算，比例由后台统一设置（当前返佣比例 <text class="bold highlight-gold">{{ inviteProfile.commissionRatePercent || 10 }}%</text>）。例如受邀会员真实出行消费 100 元，您即可获得 10 元返佣佣金，出行完成后自动结算入账。
            </text>
          </view>
        </view>

        <!-- 受邀会员明细记录 -->
        <view class="invited-members-box" v-if="inviteProfile.invitedMembers && inviteProfile.invitedMembers.length > 0">
          <view class="members-head-row">
            <text class="members-head-title">受邀会员消费与返佣明细</text>
            <text class="members-count-pill">共 {{ inviteProfile.invitedMembers.length }} 条记录</text>
          </view>
          <view class="members-list">
            <view class="member-item-row" v-for="m in inviteProfile.invitedMembers" :key="m.userId">
              <view class="member-info-col">
                <view class="member-name-badge">
                  <text class="member-name">{{ m.name }}</text>
                  <text class="member-tier">{{ m.tierName }}</text>
                </view>
                <text class="member-date" v-if="m.invitedAt">{{ formatBoundDate(m.invitedAt) }} 绑定</text>
              </view>
              <view class="member-spent-col">
                <view class="spent-row">
                  <text class="spent-label">会员消费:</text>
                  <text class="spent-num font-mono">¥{{ formatMoney(m.totalSpent) }}</text>
                </view>
                <view class="comm-row">
                  <text class="comm-label">产生返佣:</text>
                  <text class="comm-num font-mono text-gold">+¥{{ formatMoney(m.commission) }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="empty-members-tip" v-else>
          <text class="empty-tip-txt">✦ 暂无受邀会员消费记录。分享专属邀请码给好友，好友完成首次日本包车即可解锁丰厚返佣！</text>
        </view>
      </view>

      <!-- 3. 如果当前用户本身是被他人邀请的，优雅展示邀请人信息 (微型轻量展示，不再大块遮挡) -->
      <view class="inviter-pill-box" v-if="inviteProfile.hasBound && inviteProfile.inviter">
        <view class="inviter-pill-content">
          <text class="inviter-pill-label">我的专属邀请人：</text>
          <text class="inviter-pill-name">{{ inviteProfile.inviter.name }}</text>
          <text class="inviter-pill-code">({{ inviteProfile.inviter.inviteCode }})</text>
          <text class="inviter-pill-status">· 全单专属折扣已激活</text>
        </view>
      </view>

      <!-- 4. 若为新访客/游客账号，展示绑定输入框 -->
      <view class="bind-form-card" v-if="!isExistingMember && !inviteProfile.hasBound">
        <view class="card-head-row">
          <text class="card-head-title">新会员开卡 · 绑定邀请码</text>
          <text class="card-head-tag">注册仅可填写一次</text>
        </view>

        <!-- 输入栏与操作组 -->
        <view class="code-input-box" :class="{ focus: isInputFocused, valid: verifiedInviter?.valid }">
          <input
            class="input-field"
            type="text"
            v-model="inputCode"
            placeholder="请输入邀请码 (如 MYB-8820)"
            placeholder-class="input-placeholder"
            maxlength="20"
            @focus="isInputFocused = true"
            @blur="handleInputBlur"
            @input="handleCodeInput"
          />
          <view class="input-actions">
            <view class="action-btn-clean" @tap="clearInput" v-if="inputCode">
              <text class="clean-txt">✕</text>
            </view>
            <view class="action-btn-paste" @tap="pasteFromClipboard" v-else>
              <text class="paste-txt">粘贴</text>
            </view>
          </view>
        </view>

        <view class="verify-feedback-wrap" v-if="verifiedInviter">
          <view class="verify-card-valid" v-if="verifiedInviter.valid">
            <view class="valid-icon-box">✓</view>
            <view class="valid-meta">
              <view class="valid-name-row">
                <text class="valid-name">邀请人：{{ verifiedInviter.inviterName }}</text>
                <text class="valid-tier-pill">{{ verifiedInviter.tierName }}</text>
              </view>
              <text class="valid-desc">
                邀请码有效 · 注册开卡后即享{{ verifiedInviter.tierName }}同享包车特权
              </text>
            </view>
          </view>
          <view class="verify-card-invalid" v-else>
            <text class="invalid-icon">⚠</text>
            <text class="invalid-msg">{{ verifiedInviter.message || '未查询到该邀请码，请核对后重试' }}</text>
          </view>
        </view>

        <view
          class="btn-submit-bind"
          :class="{ disabled: !inputCode.trim() || submitting }"
          @tap="submitBind"
        >
          <text class="btn-submit-text" v-if="!submitting">立即绑定并激活会员</text>
          <text class="btn-submit-text" v-else>正在核销激活会籍...</text>
        </view>
      </view>

      <!-- 5. 我的专属邀请码卡片 (含微信直接分享) -->
      <view class="my-invite-card">
        <view class="card-head-row">
          <view class="title-with-icon">
            <text class="card-head-title">我的专属邀请码</text>
            <view class="mine-pill">已认证</view>
          </view>
          <text class="card-head-counter">
            已成功邀请 <text class="highlight-num">{{ inviteProfile.inviteCount || 0 }}</text> 位好友
          </text>
        </view>

        <view class="code-display-banner">
          <view class="code-text-group">
            <text class="code-lead-label">EXCLUSIVE VIP CODE</text>
            <text class="code-primary-val">{{ inviteProfile.myInviteCode || 'MYB-8820' }}</text>
          </view>
          <view class="btn-copy-code" @tap="copyMyCode">
            <text class="btn-copy-text">一键复制</text>
          </view>
        </view>

        <view class="share-helper-row">
          <text class="helper-text">
            将您的专属邀请码分享给亲友，受邀好友首次注册开卡即享专属优惠，好友出行您享 {{ inviteProfile.commissionRatePercent || 10 }}% 现金返佣！
          </text>
        </view>

        <!-- 微信小程序直接分享按钮 -->
        <view class="share-btn-wrap">
          <!-- #ifdef MP-WEIXIN -->
          <button open-type="share" class="btn-wechat-share">
            <image class="wechat-share-icon" :src="linearWechat" mode="aspectFit" />
            <text class="share-btn-text">微信直接分享给好友注册</text>
          </button>
          <!-- #endif -->
          <!-- #ifndef MP-WEIXIN -->
          <view class="btn-wechat-share" @tap="copyShareLink">
            <image class="wechat-share-icon" :src="linearWechat" mode="aspectFit" />
            <text class="share-btn-text">复制专属邀请链接分享好友</text>
          </view>
          <!-- #endif -->
        </view>
      </view>

      <!-- 6. 受邀会员专享四大核心权益 -->
      <view class="benefits-section">
        <view class="section-title-wrap">
          <text class="section-kicker">MEMBER EXCLUSIVE PRIVILEGES</text>
          <text class="section-title">受邀会员四大专属礼遇</text>
        </view>

        <view class="privileges-grid">
          <view class="privilege-card">
            <view class="privilege-icon-circle">
              <image class="linear-privilege-icon" :src="linearDiscount" mode="aspectFit" />
            </view>
            <text class="privilege-title">全单专享折扣</text>
            <text class="privilege-desc">东京/关西全境包车与接送机享受会员专属折扣立减。</text>
          </view>

          <view class="privilege-card">
            <view class="privilege-icon-circle">
              <image class="linear-privilege-icon" :src="linearCrown" mode="aspectFit" />
            </view>
            <text class="privilege-title">金牌司导优选</text>
            <text class="privilege-desc">优先锁定在日驾龄5年以上持二种免许的中日双语司导。</text>
          </view>

          <view class="privilege-card">
            <view class="privilege-icon-circle">
              <image class="linear-privilege-icon" :src="linearShield" mode="aspectFit" />
            </view>
            <text class="privilege-title">国交省绿牌全险</text>
            <text class="privilege-desc">100%正规营运车辆，尊享法定全额无上限乘客意外险。</text>
          </view>

          <view class="privilege-card">
            <view class="privilege-icon-circle">
              <image class="linear-privilege-icon" :src="linearConcierge" mode="aspectFit" />
            </view>
            <text class="privilege-title">1对1专属管家</text>
            <text class="privilege-desc">行前提供深度动线规划、在地特色餐厅预订与紧急协调。</text>
          </view>
        </view>
      </view>

      <!-- 7. 底部安全信任背书 (紧随四大礼遇，无多余空白) -->
      <view class="trust-footer-block">
        <text class="trust-title">MIYABI JAPAN VIP CHARTER</text>
        <text class="trust-sub">日本国土交通省正规营运资质 · 国交省绿牌车队全程直营</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad, onPullDownRefresh, onShareAppMessage } from '@dcloudio/uni-app'
import { walletApi, authApi } from '../../utils/api'

// 严格使用单色线性矢量图标 (Zero Emoji Policy)
const linearDiscount = '/static/icons/discount.svg'
const linearCrown = '/static/icons/crown.png'
const linearShield = '/static/icons/shield.png'
const linearConcierge = '/static/icons/concierge.png'
const linearWechat = '/static/icons/wechat.png'

const loading = ref<boolean>(true)
const submitting = ref<boolean>(false)
const isInputFocused = ref<boolean>(false)
const inputCode = ref<string>('')
const verifiedInviter = ref<any>(null)
let verifyTimer: any = null

const inviteProfile = ref<{
  userId: string
  userName: string
  vipCardNo: string
  tierName: string
  myInviteCode: string
  inviteCount: number
  hasBound: boolean
  inviter: any
  commissionRate: number
  commissionRatePercent: number
  totalMemberSpent: number
  totalCommission: number
  invitedMembers: Array<{
    userId: string
    name: string
    tierName: string
    invitedAt: string
    totalSpent: number
    commission: number
  }>
}>({
  userId: '',
  userName: '雅行贵宾',
  vipCardNo: '',
  tierName: '普通会员',
  myInviteCode: '',
  inviteCount: 0,
  hasBound: false,
  inviter: null,
  commissionRate: 0.1,
  commissionRatePercent: 10,
  totalMemberSpent: 0,
  totalCommission: 0,
  invitedMembers: [],
})

// 金额格式化
const formatMoney = (val?: number) => {
  return Number(val || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// 判断当前登录用户是否已经是正式会员
const isExistingMember = computed(() => {
  if (inviteProfile.value.hasBound) return false
  const user = authApi.getUser()
  if (!user) return false
  if (user.phone || (user.isGuest === false) || (user.username && !user.username.startsWith('guest_'))) {
    return true
  }
  return false
})

// 获取当前登录用户 ID
const getCurrentUserId = () => {
  const user = authApi.getUser()
  return user?.id || user?.username || 'USR-ROOT'
}

// 格式化绑定日期
const formatBoundDate = (dateStr: string) => {
  if (!dateStr) return '近期'
  try {
    const d = new Date(dateStr)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}年${m}月${day}日`
  } catch (e) {
    return dateStr.split('T')[0] || dateStr
  }
}

// 加载邀请档案数据
const fetchInviteProfile = async () => {
  loading.value = true
  try {
    const uid = getCurrentUserId()
    const res = await walletApi.getInviteProfile(uid)
    if (res) {
      inviteProfile.value = {
        ...inviteProfile.value,
        ...res,
      }
    }
  } catch (err) {
    console.error('获取邀请档案失败:', err)
  } finally {
    loading.value = false
  }
}

// 输入邀请码时做防抖核验
const handleCodeInput = (e: any) => {
  const val = e.detail?.value || inputCode.value || ''
  inputCode.value = val.toUpperCase().trim()

  if (verifyTimer) clearTimeout(verifyTimer)
  if (inputCode.value.length < 4) {
    verifiedInviter.value = null
    return
  }

  verifyTimer = setTimeout(() => {
    checkCodeValidity(inputCode.value)
  }, 450)
}

const handleInputBlur = () => {
  isInputFocused.value = false
  if (inputCode.value && inputCode.value.length >= 4) {
    checkCodeValidity(inputCode.value)
  }
}

// 校验邀请码有效性
const checkCodeValidity = async (code: string) => {
  if (!code || code.trim().length < 4) return
  try {
    const res = await walletApi.verifyInviteCode(code.trim())
    verifiedInviter.value = res
  } catch (err: any) {
    verifiedInviter.value = {
      valid: false,
      message: err?.message || '邀请码校验失败',
    }
  }
}

// 清空输入
const clearInput = () => {
  inputCode.value = ''
  verifiedInviter.value = null
}

// 从剪贴板粘贴
const pasteFromClipboard = () => {
  uni.getClipboardData({
    success: (res) => {
      if (res.data) {
        inputCode.value = res.data.trim().toUpperCase()
        checkCodeValidity(inputCode.value)
      }
    },
  })
}

// 提交绑定邀请码
const submitBind = async () => {
  if (!inputCode.value.trim() || submitting.value) return
  const cleanCode = inputCode.value.trim().toUpperCase()

  submitting.value = true
  try {
    const uid = getCurrentUserId()
    const res = await walletApi.bindInviteCode({
      userId: uid,
      inviteCode: cleanCode,
      isRegistration: false,
    })

    uni.showToast({
      title: '绑定成功！会员特权已激活',
      icon: 'success',
      duration: 2000,
    })

    setTimeout(() => {
      fetchInviteProfile()
    }, 1500)
  } catch (err: any) {
    uni.showToast({
      title: err?.message || '绑定失败，请核对邀请码',
      icon: 'none',
      duration: 2500,
    })
  } finally {
    submitting.value = false
  }
}

// 复制专属邀请码
const copyMyCode = () => {
  const code = inviteProfile.value.myInviteCode || 'MYB-8820'
  uni.setClipboardData({
    data: code,
    success: () => {
      uni.showToast({
        title: '邀请码已复制到剪贴板',
        icon: 'none',
      })
    },
  })
}

// 复制专属邀请链接
const copyShareLink = () => {
  const code = inviteProfile.value.myInviteCode || 'MYB-8820'
  const shareText = `【雅行日本·創専】诚邀您尊享日本高规格定制包车出行！使用我的专属邀请码「${code}」注册开卡，即刻激活全单专属立减与金牌在日司导保障：https://charter.kkjss.top/m/#/pages/invite/index?code=${code}`
  uni.setClipboardData({
    data: shareText,
    success: () => {
      uni.showToast({
        title: '专属邀请链接已复制',
        icon: 'none',
      })
    },
  })
}

// 微信小程序原生分享
onShareAppMessage(() => {
  const code = inviteProfile.value.myInviteCode || 'MYB-8820'
  const name = inviteProfile.value.userName || '雅行贵宾'
  return {
    title: `【雅行日本】您的好友「${name}」邀请您体验日本高奢包车，注册立享全单折扣！`,
    path: `/pages/invite/index?code=${code}`,
    imageUrl: '/static/icons/logo.png',
  }
})

onLoad((options: any) => {
  if (options?.code) {
    inputCode.value = options.code.toUpperCase().trim()
    checkCodeValidity(inputCode.value)
  }
  fetchInviteProfile()
})

onPullDownRefresh(async () => {
  await fetchInviteProfile()
  uni.stopPullDownRefresh()
})
</script>

<style scoped>
.zen-invite-page {
  min-height: 100vh;
  background-color: #F8F8F7;
  padding: 14px 14px calc(env(safe-area-inset-bottom, 20px) + 32px);
  box-sizing: border-box;
}

.invite-content-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* 加载态 */
.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120px 0;
  gap: 14px;
}

.loading-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-top-color: #111111;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 13px;
  color: #888880;
  letter-spacing: 0.5px;
}

/* 1. 顶部尊荣品牌横幅 */
.invite-hero-banner {
  background: linear-gradient(135deg, #111111 0%, #1A1A1A 60%, #24221D 100%);
  border-radius: 14px;
  padding: 20px 18px 22px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  position: relative;
  overflow: hidden;
}

.invite-hero-banner::after {
  content: '';
  position: absolute;
  top: -30px;
  right: -30px;
  width: 140px;
  height: 140px;
  background: radial-gradient(circle, rgba(212, 175, 55, 0.18) 0%, transparent 70%);
  pointer-events: none;
}

.hero-brand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.hero-brand-en {
  font-size: 10px;
  letter-spacing: 1.5px;
  font-weight: 700;
  color: #D4AF37;
  text-transform: uppercase;
}

.hero-vip-badge {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(212, 175, 55, 0.16);
  border: 1px solid rgba(212, 175, 55, 0.35);
  padding: 2px 8px;
  border-radius: 100px;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #D4AF37;
  box-shadow: 0 0 6px rgba(212, 175, 55, 0.8);
}

.vip-badge-txt {
  font-size: 10px;
  color: #E6C875;
  font-weight: 600;
}

.hero-main-title {
  font-size: 18px;
  font-weight: 800;
  color: #FFFFFF;
  line-height: 1.35;
  margin-bottom: 6px;
  letter-spacing: 0.5px;
}

.hero-sub-title {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.68);
  line-height: 1.55;
  display: block;
}

/* 2. 【核心大盘】我的邀请与返佣总览 */
.commission-dashboard-card {
  background: #FFFFFF;
  border-radius: 14px;
  padding: 18px 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
  border: 1px solid #ECEBE6;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dash-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid #F2F1ED;
}

.dash-title-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dash-crown-icon {
  width: 20px;
  height: 20px;
}

.dash-main-title {
  font-size: 15px;
  font-weight: 800;
  color: #111111;
  letter-spacing: 0.3px;
}

.dash-rate-badge {
  background: rgba(212, 175, 55, 0.12);
  border: 1px solid rgba(212, 175, 55, 0.3);
  padding: 3px 9px;
  border-radius: 100px;
}

.dash-rate-txt {
  font-size: 11px;
  font-weight: 700;
  color: #B38F22;
}

/* 双指标统计网格 */
.dash-stats-grid {
  display: flex;
  align-items: stretch;
  background: #FAF9F6;
  border: 1px solid #EFECE4;
  border-radius: 10px;
  padding: 14px 12px;
}

.stat-cell {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  text-align: center;
}

.stat-cell.border-left {
  border-left: 1px solid #E4E0D5;
}

.stat-label {
  font-size: 11.5px;
  color: #777770;
  font-weight: 500;
}

.stat-val-row {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.stat-currency {
  font-size: 14px;
  font-weight: 700;
  color: #B38F22;
}

.stat-num {
  font-size: 26px;
  font-weight: 800;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
  color: #111111;
  line-height: 1;
}

.stat-num.highlight {
  color: #111111;
}

.stat-num.gold {
  color: #B38F22;
}

.stat-unit {
  font-size: 11px;
  color: #888880;
  font-weight: 600;
}

.stat-sub-tip {
  font-size: 10px;
  color: #999990;
}

/* 返佣规则条 */
.commission-rule-box {
  background: #F5F4EF;
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.rule-icon-circle {
  font-size: 12px;
  color: #B38F22;
  line-height: 1.4;
}

.rule-text-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rule-title {
  font-size: 11px;
  font-weight: 700;
  color: #444440;
}

.rule-desc {
  font-size: 11px;
  color: #666660;
  line-height: 1.5;
}

.rule-desc .bold {
  font-weight: 700;
  color: #222220;
}

.rule-desc .highlight-gold {
  color: #B38F22;
}

/* 受邀会员明细列表 */
.invited-members-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid #F0EEE8;
  padding-top: 12px;
}

.members-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.members-head-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #111111;
}

.members-count-pill {
  font-size: 10.5px;
  color: #888880;
  background: #F0F0EC;
  padding: 2px 7px;
  border-radius: 100px;
}

.members-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.member-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #FAF9F6;
  border-radius: 8px;
  padding: 9px 12px;
  border: 1px solid #F0ECE2;
}

.member-info-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.member-name-badge {
  display: flex;
  align-items: center;
  gap: 6px;
}

.member-name {
  font-size: 12.5px;
  font-weight: 700;
  color: #111111;
}

.member-tier {
  font-size: 9.5px;
  background: #111111;
  color: #D4AF37;
  padding: 1px 5px;
  border-radius: 3px;
  font-weight: 600;
}

.member-date {
  font-size: 10px;
  color: #999990;
}

.member-spent-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.spent-row, .comm-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.spent-label, .comm-label {
  font-size: 10px;
  color: #888880;
}

.spent-num {
  font-size: 11px;
  color: #444440;
}

.comm-num {
  font-size: 12px;
  font-weight: 700;
}

.text-gold {
  color: #B38F22;
}

.empty-members-tip {
  padding: 6px 4px;
}

.empty-tip-txt {
  font-size: 11px;
  color: #888880;
  line-height: 1.5;
}

/* 3. 我的邀请人轻量胶囊 */
.inviter-pill-box {
  background: #FAF9F6;
  border: 1px solid #EBE7DE;
  border-radius: 8px;
  padding: 8px 12px;
}

.inviter-pill-content {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  font-size: 11px;
}

.inviter-pill-label {
  color: #777770;
}

.inviter-pill-name {
  font-weight: 700;
  color: #111111;
}

.inviter-pill-code {
  color: #888880;
  font-family: monospace;
}

.inviter-pill-status {
  color: #10B981;
  font-weight: 600;
}

/* 4. 新用户绑定卡片 */
.bind-form-card {
  background: #FFFFFF;
  border-radius: 14px;
  padding: 18px 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
  border: 1px solid #ECEBE6;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-head-title {
  font-size: 14px;
  font-weight: 800;
  color: #111111;
}

.card-head-tag {
  font-size: 10.5px;
  color: #92400E;
  background: #FEF3C7;
  padding: 2px 7px;
  border-radius: 100px;
  font-weight: 600;
}

.code-input-box {
  display: flex;
  align-items: center;
  background: #F5F5F3;
  border: 1.5px solid #E5E5E2;
  border-radius: 10px;
  padding: 0 14px;
  height: 48px;
  transition: all 0.2s ease;
}

.code-input-box.focus {
  background: #FFFFFF;
  border-color: #111111;
  box-shadow: 0 0 0 3px rgba(17, 17, 17, 0.06);
}

.input-field {
  flex: 1;
  height: 100%;
  font-size: 15px;
  font-weight: 700;
  color: #111111;
  letter-spacing: 1px;
}

.input-placeholder {
  font-size: 13px;
  color: #AAAAA5;
  font-weight: 400;
  letter-spacing: normal;
}

.action-btn-clean, .action-btn-paste {
  padding: 4px 8px;
  background: #EBEBE8;
  border-radius: 4px;
  cursor: pointer;
}

.clean-txt, .paste-txt {
  font-size: 11px;
  color: #666660;
  font-weight: 600;
}

.btn-submit-bind {
  height: 44px;
  background: #111111;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.btn-submit-bind.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-submit-text {
  font-size: 13.5px;
  font-weight: 700;
  color: #FFFFFF;
}

/* 5. 我的专属邀请码卡片 */
.my-invite-card {
  background: #FFFFFF;
  border-radius: 14px;
  padding: 18px 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
  border: 1px solid #ECEBE6;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.title-with-icon {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mine-pill {
  font-size: 10px;
  background: #111111;
  color: #FFFFFF;
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 600;
}

.card-head-counter {
  font-size: 11px;
  color: #777770;
}

.highlight-num {
  font-weight: 800;
  color: #111111;
}

.code-display-banner {
  background: #FAF9F6;
  border: 1.5px dashed #D6D2C4;
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.code-text-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.code-lead-label {
  font-size: 9.5px;
  color: #999990;
  letter-spacing: 1px;
  font-weight: 700;
}

.code-primary-val {
  font-size: 22px;
  font-weight: 900;
  color: #111111;
  letter-spacing: 2px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
}

.btn-copy-code {
  background: #111111;
  padding: 7px 14px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-copy-text {
  font-size: 12px;
  font-weight: 700;
  color: #FFFFFF;
}

.share-helper-row {
  padding: 0 2px;
}

.helper-text {
  font-size: 11.5px;
  color: #777770;
  line-height: 1.5;
}

/* 微信小程序专属分享按钮 */
.share-btn-wrap {
  width: 100%;
}

.btn-wechat-share {
  width: 100%;
  height: 44px;
  background: #F4F4F2;
  border: 1px solid #E2E2DF;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0;
  line-height: normal;
  cursor: pointer;
}

.btn-wechat-share::after {
  border: none;
}

.wechat-share-icon {
  width: 18px;
  height: 18px;
}

.share-btn-text {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

/* 6. 受邀会员四大专属礼遇 */
.benefits-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 4px;
}

.section-title-wrap {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.section-kicker {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 1.2px;
  color: #999990;
  text-transform: uppercase;
}

.section-title {
  font-size: 15px;
  font-weight: 800;
  color: #111111;
}

.privileges-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.privilege-card {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 16px 14px;
  border: 1px solid #ECEBE6;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.privilege-icon-circle {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #F0F0EE;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
}

.linear-privilege-icon {
  width: 18px;
  height: 18px;
}

.privilege-title {
  font-size: 13px;
  font-weight: 700;
  color: #111111;
}

.privilege-desc {
  font-size: 11px;
  color: #777770;
  line-height: 1.45;
}

/* 7. 底部信任说明 (无多余空白) */
.trust-footer-block {
  text-align: center;
  padding: 24px 0 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.trust-title {
  font-size: 10.5px;
  letter-spacing: 1.5px;
  font-weight: 700;
  color: #888880;
  text-transform: uppercase;
}

.trust-sub {
  font-size: 10px;
  color: #AAAAA5;
}
</style>
