<template>
  <view class="zen-page-container">
    <!-- 顶部状态栏与用户头像信息 -->
    <view class="profile-header">
      <!-- 1. 已登录用户顶栏 -->
      <template v-if="isLoggedIn">
        <view class="user-info-row">
          <view class="user-avatar-wrap" @tap="handleAvatarClick">
            <UserAvatar
              :src="currentUser.avatar"
              :name="currentUser.nickname || currentUser.name || wallet.userName"
              :size="56"
            />
            <view class="avatar-edit-badge" v-if="!isGuestUser">
              <image class="linear-pencil-icon" :src="linearPencil" mode="aspectFit" />
            </view>
          </view>
          <view class="user-text-meta">
            <view class="user-name-line">
              <text class="user-name">{{ currentUser.nickname || currentUser.name || wallet.userName || '尊享贵宾' }}</text>
              <text class="vip-badge-pill" :class="{ regular: !isVipTier }">{{ wallet.tierName || (isGuestUser ? '普通游客' : '普通会员') }}</text>
            </view>
            <text class="user-id-code">卡号：{{ wallet.vipCardNo || (currentUser.id ? 'ID: ' + currentUser.id : '未开通正式卡') }} · {{ currentUser.phone || currentUser.email || (isGuestUser ? '游客账号' : '已绑定会员') }}</text>
          </view>
        </view>

        <!-- 游客转正提示条 (仅游客身份显示) -->
        <view class="guest-upgrade-banner" v-if="isGuestUser">
          <view class="upgrade-tip-left">
            <text class="upgrade-title">当前为游客体验身份</text>
            <text class="upgrade-sub">一键授权手机号，升级正式会员并激活充值折扣权益</text>
          </view>
          <!-- #ifdef MP-WEIXIN -->
          <button
            class="btn-upgrade-phone"
            open-type="getPhoneNumber"
            @getphonenumber="onGetPhoneNumber"
          >
            升级正式会员
          </button>
          <!-- #endif -->
          <!-- #ifndef MP-WEIXIN -->
          <button class="btn-upgrade-phone" @tap="onSimulateUpgrade">
            升级正式会员
          </button>
          <!-- #endif -->
        </view>
      </template>

      <!-- 2. 未登录游客顶栏：极简轻量，全线性图标，突出登录按钮 -->
      <template v-else>
        <view class="user-info-row guest-row" @tap="openAuthModal('pwd-login')">
          <view class="user-avatar-wrap guest">
            <image class="brand-avatar-logo" :src="brandLogo" mode="aspectFit" />
          </view>
          <view class="user-text-meta">
            <view class="user-name-line">
              <text class="user-name">点击登录 / 注册</text>
            </view>
            <text class="user-id-code">登录后查看会员权益与行程资产</text>
          </view>
          <view class="guest-login-btn-wrap">
            <button class="btn-quick-login">登录 / 注册</button>
          </view>
        </view>
      </template>
    </view>

    <!-- 主滚动区域 -->
    <scroll-view
      scroll-y
      class="main-scroll"
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
    >
      <!-- 骨架屏加载态 -->
      <view class="profile-skeleton-wrap" v-if="isPageLoading">
        <zen-skeleton type="profile" />
      </view>

      <view class="content-body" v-else>
        <!-- 1. 会员卡片 (仅在登录态显示) -->
        <view class="vip-metal-card" :class="{ regular: !isVipTier }" v-if="isLoggedIn && !isGuestUser">
          <view class="card-top-row">
            <view class="card-brand-box">
              <text class="card-brand-en">NAGIO VIP</text>
              <text class="card-brand-cn">{{ isVipTier ? '創専 · 黑金尊荣卡' : '創専 · 会员专享卡' }}</text>
            </view>
            <view class="vip-badge-pill" :class="{ regular: !isVipTier }">
              <image class="linear-crown-icon" :src="linearCrown" mode="aspectFit" />
              <text class="vip-badge-text">{{ isVipTier ? 'VIP 尊享' : 'MEMBER' }}</text>
            </view>
          </view>

          <!-- 余额展示 (纯人民币 CNY 结算) -->
          <view class="card-balance-block">
            <text class="balance-label">储值账户可用总额 (CNY)</text>
            <view class="balance-num-row">
              <text class="balance-currency">¥</text>
              <text class="balance-amount">{{ Number(wallet.balance || 0).toLocaleString() }}</text>
            </view>
          </view>

          <!-- 卡片底部信息 -->
          <view class="card-bottom-row">
            <view class="card-sub-info">
              <text class="sub-info-label">储值账户可用总额 · 纯净储值消费</text>
            </view>
            <view class="card-discount-tag">{{ wallet.hasDiscount && wallet.discountText ? '全单 ' + wallet.discountText + ' 专享' : '标准费率' }}</view>
          </view>
        </view>

        <!-- 2. 核心功能快捷金刚区 (两列对齐，全线性图标：会员储值 + 专属管家) -->
        <view class="quick-nav-grid" v-if="isLoggedIn && !isGuestUser">
          <view class="nav-item" @tap="handleTopupClick">
            <view class="nav-icon-circle">
              <image class="linear-nav-icon" :src="linearWallet" mode="aspectFit" />
            </view>
            <text class="nav-title">会员储值</text>
            <text class="nav-sub">储值享包车折扣</text>
          </view>

          <view class="nav-item" @tap="goToConcierge">
            <view class="nav-icon-circle">
              <image class="linear-nav-icon" :src="linearConcierge" mode="aspectFit" />
            </view>
            <text class="nav-title">专属管家</text>
            <text class="nav-sub">微信1对1响应</text>
          </view>
        </view>

        <!-- 3. 标准功能菜单列表 (全线性图标极简设计) -->
        <view class="menu-list-card">
          <view class="menu-list-item" @tap="handleOrderClick">
            <view class="menu-item-left">
              <view class="menu-icon-box">
                <image class="linear-menu-icon" :src="linearCar" mode="aspectFit" />
              </view>
              <view class="menu-item-texts">
                <text class="menu-item-title">我的包车订单</text>
                <text class="menu-item-desc">实时查看行程预约与派单状态</text>
              </view>
            </view>
            <image class="linear-arrow-icon" :src="linearArrowRight" mode="aspectFit" />
          </view>

          <view class="menu-list-item" @tap="handlePassengerClick">
            <view class="menu-item-left">
              <view class="menu-icon-box">
                <image class="linear-menu-icon" :src="linearPassengers" mode="aspectFit" />
              </view>
              <view class="menu-item-texts">
                <text class="menu-item-title">常用乘车人</text>
                <text class="menu-item-desc">保存同行人员信息，预约更便捷</text>
              </view>
            </view>
            <image class="linear-arrow-icon" :src="linearArrowRight" mode="aspectFit" />
          </view>

          <!-- 会员专属邀请与绑定 -->
          <view class="menu-list-item" @tap="goToInvite">
            <view class="menu-item-left">
              <view class="menu-icon-box">
                <image class="linear-menu-icon" :src="linearInvite" mode="aspectFit" />
              </view>
              <view class="menu-item-texts">
                <view class="item-title-row">
                  <text class="menu-item-title">会员邀请与专属绑定</text>
                  <text class="menu-item-badge" :class="{ bound: wallet.inviterId || wallet.inviterCode }">
                    {{ (wallet.inviterId || wallet.inviterCode) ? '已激活' : '输入邀请码' }}
                  </text>
                </view>
                <text class="menu-item-desc">激活受邀特权 · 查看我的专属邀请码</text>
              </view>
            </view>
            <image class="linear-arrow-icon" :src="linearArrowRight" mode="aspectFit" />
          </view>

          <view class="menu-list-item" @tap="handleProfileClick">
            <view class="menu-item-left">
              <view class="menu-icon-box">
                <image class="linear-menu-icon" :src="linearSettings" mode="aspectFit" />
              </view>
              <view class="menu-item-texts">
                <text class="menu-item-title">账号与资料设置</text>
                <text class="menu-item-desc">修改专属头像、昵称与登录密码</text>
              </view>
            </view>
            <image class="linear-arrow-icon" :src="linearArrowRight" mode="aspectFit" />
          </view>

          <view class="menu-list-item" @tap="showLicenseInfo">
            <view class="menu-item-left">
              <view class="menu-icon-box">
                <image class="linear-menu-icon" :src="linearShield" mode="aspectFit" />
              </view>
              <view class="menu-item-texts">
                <text class="menu-item-title">日本国交省正规营运绿牌资质</text>
                <text class="menu-item-desc">100% 官方正规绿牌营运保障</text>
              </view>
            </view>
            <image class="linear-arrow-icon" :src="linearArrowRight" mode="aspectFit" />
          </view>
        </view>

        <!-- 4. 退出登录按钮 (仅在登录态显示) -->
        <view class="logout-btn-box" v-if="isLoggedIn">
          <button class="btn-logout" @tap="handleLogout">退出当前账号</button>
        </view>

        <!-- 底部声明 -->
        <view class="profile-footer-tip">
          <text class="tip-line">NAGIO VIP · 会员中心</text>
          <text class="tip-line">如需升级理事会籍或定制长线行程，请随时联系您的专属旅行管家</text>
        </view>
      </view>
    </scroll-view>

    <!-- ================= 认证弹窗抽屉 (邮箱注册 / 密码登录 / 免密登录 / 找回密码) ================= -->
    <view class="modal-mask" v-if="showAuthModal" @tap="showAuthModal = false">
      <view class="modal-drawer" @tap.stop>
        <!-- 弹窗顶栏 -->
        <view class="modal-top-row">
          <text class="modal-title">{{ authModeTitle }}</text>
          <view class="modal-close-btn" @tap="showAuthModal = false">✕</view>
        </view>

        <!-- 选项卡切换 (找回密码模式除外) -->
        <view class="auth-tabs" v-if="authMode !== 'forgot'">
          <view
            class="auth-tab"
            :class="{ active: authMode === 'pwd-login' }"
            @tap="authMode = 'pwd-login'"
          >
            <text class="tab-text">密码登录</text>
          </view>
          <view
            class="auth-tab"
            :class="{ active: authMode === 'code-login' }"
            @tap="authMode = 'code-login'"
          >
            <text class="tab-text">免密登录</text>
          </view>
          <view
            class="auth-tab"
            :class="{ active: authMode === 'register' }"
            @tap="authMode = 'register'"
          >
            <text class="tab-text">注册账号</text>
          </view>
        </view>

        <!-- 1. 邮箱注册表单 -->
        <view class="form-container" v-if="authMode === 'register'">
          <view class="form-item">
            <text class="form-label">注册邮箱</text>
            <input
              class="form-input"
              type="text"
              v-model="regForm.email"
              placeholder="请输入您的邮箱地址"
            />
          </view>

          <view class="form-item">
            <text class="form-label">邮箱验证码</text>
            <view class="input-with-btn">
              <input
                class="form-input flex-1"
                type="text"
                v-model="regForm.code"
                placeholder="6位验证码"
                maxlength="6"
              />
              <button
                class="btn-send-code"
                :disabled="countdown > 0"
                @tap="handleSendCode(regForm.email, 'register')"
              >
                {{ countdown > 0 ? `${countdown}s 后重试` : '获取验证码' }}
              </button>
            </view>
          </view>

          <view class="form-tip-box real-tip" v-if="isRealSent">
            <text class="tip-txt">📬 验证码已直发真实邮箱（若未收到请检查垃圾箱/Spam）</text>
            <text class="tip-link" v-if="lastSentCode" @tap="regForm.code = lastSentCode">未收到？一键填入</text>
          </view>
          <view class="form-tip-box" v-else-if="lastSentCode">
            <text class="tip-txt">📩 模拟验证码：{{ lastSentCode }}</text>
            <text class="tip-link" @tap="regForm.code = lastSentCode">一键填入</text>
          </view>

          <view class="form-item">
            <text class="form-label">设置初始登录密码</text>
            <view class="input-with-eye">
              <input
                class="form-input flex-1"
                :type="showRegPwd ? 'text' : 'password'"
                v-model="regForm.password"
                placeholder="设置6位以上密码"
              />
              <view class="eye-toggle-btn" @tap="showRegPwd = !showRegPwd">
                <image class="eye-icon" :src="showRegPwd ? linearEye : linearEyeOff" mode="aspectFit" />
              </view>
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">确认密码</text>
            <view class="input-with-eye">
              <input
                class="form-input flex-1"
                :type="showRegConfirmPwd ? 'text' : 'password'"
                v-model="regForm.confirmPassword"
                placeholder="再次输入设置的密码"
              />
              <view class="eye-toggle-btn" @tap="showRegConfirmPwd = !showRegConfirmPwd">
                <image class="eye-icon" :src="showRegConfirmPwd ? linearEye : linearEyeOff" mode="aspectFit" />
              </view>
            </view>
          </view>

          <!-- 邀请码 (选填，注册时专属绑定) -->
          <view class="form-item">
            <view class="label-with-tag">
              <text class="form-label">专属邀请码</text>
              <text class="optional-tag">选填 · 激活特权</text>
            </view>
            <input
              class="form-input"
              type="text"
              v-model="regForm.inviteCode"
              placeholder="有邀请码可输入 (如 MYB-8820)"
            />
          </view>

          <view class="agree-row">
            <checkbox-group @change="onAgreeChange">
              <label class="checkbox-label">
                <checkbox value="agree" :checked="regForm.agreeTerms" color="#111111" style="transform: scale(0.7);" />
                <text class="agree-text">已阅读并同意《会员服务与隐私协议》</text>
              </label>
            </checkbox-group>
          </view>

          <button class="btn-submit" :loading="submitLoading" @tap="handleRegisterSubmit">
            立即注册并自动登录
          </button>
        </view>

        <!-- 2. 邮箱密码登录表单 -->
        <view class="form-container" v-if="authMode === 'pwd-login'">
          <view class="form-item">
            <text class="form-label">登录邮箱</text>
            <input
              class="form-input"
              type="text"
              v-model="loginForm.email"
              placeholder="请输入已注册的邮箱"
            />
          </view>

          <view class="form-item">
            <text class="form-label">登录密码</text>
            <view class="input-with-eye">
              <input
                class="form-input flex-1"
                :type="showLoginPwd ? 'text' : 'password'"
                v-model="loginForm.password"
                placeholder="请输入登录密码"
              />
              <view class="eye-toggle-btn" @tap="showLoginPwd = !showLoginPwd">
                <image class="eye-icon" :src="showLoginPwd ? linearEye : linearEyeOff" mode="aspectFit" />
              </view>
            </view>
          </view>

          <view class="helper-row">
            <text class="helper-link" @tap="authMode = 'forgot'">忘记密码？</text>
          </view>

          <button class="btn-submit" :loading="submitLoading" @tap="handlePwdLoginSubmit">
            登 录
          </button>
        </view>

        <!-- 3. 邮箱验证码免密登录表单 -->
        <view class="form-container" v-if="authMode === 'code-login'">
          <view class="form-item">
            <text class="form-label">登录邮箱</text>
            <input
              class="form-input"
              type="text"
              v-model="codeLoginForm.email"
              placeholder="请输入邮箱 (未注册将自动开卡)"
            />
          </view>

          <view class="form-item">
            <text class="form-label">邮箱验证码</text>
            <view class="input-with-btn">
              <input
                class="form-input flex-1"
                type="text"
                v-model="codeLoginForm.code"
                placeholder="6位验证码"
                maxlength="6"
              />
              <button
                class="btn-send-code"
                :disabled="countdown > 0"
                @tap="handleSendCode(codeLoginForm.email, 'login')"
              >
                {{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}
              </button>
            </view>
          </view>

          <view class="form-tip-box real-tip" v-if="isRealSent">
            <text class="tip-txt">📬 验证码已发送至真实邮箱（若未收到请检查垃圾箱/推广邮件）</text>
          </view>
          <view class="form-tip-box" v-else-if="lastSentCode">
            <text class="tip-txt">📩 模拟验证码：{{ lastSentCode }}</text>
            <text class="tip-link" @tap="codeLoginForm.code = lastSentCode">一键填入</text>
          </view>

          <button class="btn-submit" :loading="submitLoading" @tap="handleCodeLoginSubmit">
            免密一键登录
          </button>
        </view>

        <!-- 4. 找回密码流程 -->
        <view class="form-container" v-if="authMode === 'forgot'">
          <view class="form-item">
            <text class="form-label">已绑定的邮箱</text>
            <input
              class="form-input"
              type="text"
              v-model="forgotForm.email"
              placeholder="输入注册时的邮箱地址"
            />
          </view>

          <view class="form-item">
            <text class="form-label">邮箱验证码</text>
            <view class="input-with-btn">
              <input
                class="form-input flex-1"
                type="text"
                v-model="forgotForm.code"
                placeholder="6位验证码"
                maxlength="6"
              />
              <button
                class="btn-send-code"
                :disabled="countdown > 0"
                @tap="handleSendCode(forgotForm.email, 'reset')"
              >
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </button>
            </view>
          </view>

          <view class="form-tip-box real-tip" v-if="isRealSent">
            <text class="tip-txt">📬 验证码已发送至真实邮箱（若未收到请检查垃圾箱/推广邮件）</text>
          </view>
          <view class="form-tip-box" v-else-if="lastSentCode">
            <text class="tip-txt">📩 模拟验证码：{{ lastSentCode }}</text>
            <text class="tip-link" @tap="forgotForm.code = lastSentCode">一键填入</text>
          </view>

          <view class="form-item">
            <text class="form-label">设置全新密码</text>
            <view class="input-with-eye">
              <input
                class="form-input flex-1"
                :type="showForgotPwd ? 'text' : 'password'"
                v-model="forgotForm.newPassword"
                placeholder="请输入新的登录密码"
              />
              <view class="eye-toggle-btn" @tap="showForgotPwd = !showForgotPwd">
                <image class="eye-icon" :src="showForgotPwd ? linearEye : linearEyeOff" mode="aspectFit" />
              </view>
            </view>
          </view>

          <view class="helper-row">
            <text class="helper-link" @tap="authMode = 'pwd-login'">返回密码登录</text>
          </view>

          <button class="btn-submit" :loading="submitLoading" @tap="handleForgotSubmit">
            确认重置并自动登录
          </button>
        </view>

      </view>
    </view>

    <!-- ================= 修改个人资料抽屉 (Profile Edit Modal) ================= -->
    <view class="modal-mask" v-if="showProfileEditModal" @tap="showProfileEditModal = false">
      <view class="modal-drawer" @tap.stop>
        <view class="modal-top-row">
          <text class="modal-title">编辑个人资料</text>
          <view class="modal-close-btn" @tap="showProfileEditModal = false">✕</view>
        </view>

        <!-- 1. 真实上传会员头像 (相册选图/拍照上传) -->
        <view class="form-item">
          <text class="form-label">会员专属头像</text>
          <view class="avatar-upload-box" @tap="chooseAndUploadAvatar">
            <view class="avatar-upload-left">
              <UserAvatar
                :src="profileForm.avatar"
                :name="profileForm.nickname || currentUser.nickname || wallet.userName"
                :size="54"
              />
              <view class="avatar-camera-badge">
                <image class="camera-icon" :src="linearCamera" mode="aspectFit" />
              </view>
            </view>
            <view class="avatar-upload-right">
              <view class="upload-action-row">
                <text class="upload-action-text">点击上传 / 更换真实头像</text>
                <text class="upload-status-tag" v-if="uploadingAvatar">上传中...</text>
              </view>
              <text class="upload-hint-text">支持从相册选择照片或拍照上传，推荐 1:1 正方形</text>
            </view>
          </view>
        </view>

        <!-- 2. 修改昵称 -->
        <view class="form-item">
          <text class="form-label">会员昵称</text>
          <input
            class="form-input"
            type="text"
            v-model="profileForm.nickname"
            placeholder="请输入个性昵称"
          />
        </view>

        <!-- 3. 修改密码 -->
        <view class="form-item">
          <text class="form-label">修改密码 (不填则保留原密码)</text>
          <view class="input-with-eye">
            <input
              class="form-input flex-1"
              :type="showProfilePwd ? 'text' : 'password'"
              v-model="profileForm.password"
              placeholder="输入新密码 (6位以上)"
            />
            <view class="eye-toggle-btn" @tap="showProfilePwd = !showProfilePwd">
              <image class="eye-icon" :src="showProfilePwd ? linearEye : linearEyeOff" mode="aspectFit" />
            </view>
          </view>
        </view>

        <button class="btn-submit" :loading="submitLoading" @tap="handleSaveProfile">
          保存全部修改
        </button>
      </view>
    </view>


  </view>
</template>

<script setup lang="ts">
const brandLogo = '/static/logo.png'
import UserAvatar from '../../components/UserAvatar.vue'
import ZenSkeleton from '../../components/ZenSkeleton.vue'
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { onPullDownRefresh, onShow, onLoad } from '@dcloudio/uni-app'
import { authApi, walletApi, uploadApi } from '../../utils/api'
// native tabBar used

// 响应式状态
const isPageLoading = ref<boolean>(true)
const isLoggedIn = ref<boolean>(false)
const isGuestUser = computed(() => {
  // 1. 若已绑定手机号，或标记为正式会员，一律视为正式会员，绝不作为游客判定
  if (currentUser.value?.phone || wallet.value?.phone) return false
  if (currentUser.value?.isGuest === false || wallet.value?.isGuest === false) return false

  // 2. 否则按游客特征判定
  return !!(
    currentUser.value?.isGuest ||
    wallet.value?.isGuest ||
    (currentUser.value?.username && currentUser.value.username.startsWith('guest_')) ||
    (wallet.value?.username && wallet.value.username.startsWith('guest_')) ||
    (currentUser.value?.nickname && currentUser.value.nickname.startsWith('游客')) ||
    (wallet.value?.userName && wallet.value.userName.startsWith('游客'))
  )
})
const currentUser = ref<any>({})
const wallet = ref<any>({})
const isRefreshing = ref<boolean>(false)
const submitLoading = ref<boolean>(false)

// 认证弹窗状态
const showAuthModal = ref<boolean>(false)
const authMode = ref<'register' | 'pwd-login' | 'code-login' | 'forgot'>('register')
const countdown = ref<number>(0)
const lastSentCode = ref<string>('')
const isRealSent = ref<boolean>(false)

// 密码显隐状态控制 (默认密文隐藏，点击眼睛图标切换明文/密文)
const showLoginPwd = ref<boolean>(false)
const showRegPwd = ref<boolean>(false)
const showRegConfirmPwd = ref<boolean>(false)
const showForgotPwd = ref<boolean>(false)
const showProfilePwd = ref<boolean>(false)

// 个人资料编辑弹窗 & 头像上传状态
const showProfileEditModal = ref<boolean>(false)
const uploadingAvatar = ref<boolean>(false)
const defaultAvatar = ''

// 表单对象
const regForm = reactive({
  email: '',
  code: '',
  password: '',
  confirmPassword: '',
  inviteCode: '',
  agreeTerms: true,
})

const loginForm = reactive({
  email: '',
  password: '',
})

const codeLoginForm = reactive({
  email: '',
  code: '',
})

const forgotForm = reactive({
  email: '',
  code: '',
  newPassword: '',
})

const profileForm = reactive({
  avatar: '',
  nickname: '',
  password: '',
})

// 线性矢量图标 (本地高清矢量/PNG，微信小程序与 H5 原生完美支持)
const linearCrown = '/static/icons/crown.png'
const linearCamera = '/static/icons/camera.png'
const linearGuestAvatar = '/static/icons/guest-avatar.png'
const linearPencil = '/static/icons/pencil.png'
const linearWallet = '/static/icons/wallet.png'
const linearConcierge = '/static/icons/concierge.png'
const linearCar = '/static/icons/car.png'
const linearPassengers = '/static/icons/passengers.png'
const linearInvite = '/static/icons/invite.svg'
const linearSettings = '/static/icons/settings.png'
const linearShield = '/static/icons/shield.png'
const linearArrowRight = '/static/icons/arrow-right.png'

// 密码显隐线性矢量图标 (睁眼 / 闭眼)
const linearEye = '/static/icons/eye.png'
const linearEyeOff = '/static/icons/eye-off.png'

const authModeTitle = computed(() => {
  switch (authMode.value) {
    case 'register':
      return '会員登録 · 邮箱极速注册'
    case 'pwd-login':
      return '会員ログイン · 密码登录'
    case 'code-login':
      return '快捷ログイン · 免密登录'
    case 'forgot':
      return 'パスワード再設定 · 找回密码'
    default:
      return '会员认证中心'
  }
})

const isVipTier = computed(() => {
  const t = wallet.value?.tierName || ''
  return t.includes('黑金') || t.includes('VIP')
})

const promptGuestUpgrade = (reason: string = '该功能为正式会员专享，请先升级为正式会员') => {
  uni.showModal({
    title: '升级正式会员',
    content: reason,
    confirmText: '立即升级',
    cancelText: '我知道了',
    confirmColor: '#111111',
    success: (res) => {
      if (res.confirm) {
        // #ifndef MP-WEIXIN
        onSimulateUpgrade()
        // #endif
        // #ifdef MP-WEIXIN
        uni.showToast({
          title: '请点击页面上方“升级正式会员”快速绑定',
          icon: 'none',
          duration: 3000,
        })
        // #endif
      }
    },
  })
}

const handleTopupClick = () => {
  if (!isLoggedIn.value) {
    openAuthModal('pwd-login')
    return
  }
  if (isGuestUser.value) {
    promptGuestUpgrade('会员储值充值属于正式会员权益，请先授权手机号升级为会员')
    return
  }
  goToTopup()
}

const handleProfileClick = () => {
  if (!isLoggedIn.value) {
    openAuthModal('pwd-login')
    return
  }
  if (isGuestUser.value) {
    promptGuestUpgrade('修改资料与个性设置属于正式会员权益，请先授权手机号升级为会员')
    return
  }
  showProfileEditModal.value = true
}

const goToInvite = () => {
  uni.navigateTo({ url: '/pages/invite/index' })
}

const handleOrderClick = () => {
  if (!isLoggedIn.value) {
    openAuthModal('pwd-login')
    return
  }
  if (isGuestUser.value) {
    promptGuestUpgrade('查看包车订单属于正式会员权益，请先授权手机号升级为会员')
    return
  }
  uni.switchTab({ url: '/pages/trips/index' })
}

const handlePassengerClick = () => {
  if (!isLoggedIn.value) {
    openAuthModal('pwd-login')
    return
  }
  if (isGuestUser.value) {
    promptGuestUpgrade('常用乘车人管理属于正式会员权益，请先授权手机号升级为会员')
    return
  }
  uni.showToast({ title: '乘车人信息同步中', icon: 'none' })
}

const showLicenseInfo = () => {
  uni.showModal({
    title: '正规营运绿牌资质',
    content: '全车队 100% 持有日本国土交通省核发绿牌客运营运资质，配备法定高额乘客座席意外保险，安全合规保障。',
    showCancel: false,
    confirmText: '了解',
  })
}

// 微信小程序手机号快速验证转正
const onGetPhoneNumber = async (e: any) => {
  console.log('[onGetPhoneNumber] 手机号授权回调:', e)
  const detail = e?.detail || {}

  // 1. 用户取消或拒绝授权
  if (detail.errMsg && (detail.errMsg.includes('deny') || detail.errMsg.includes('cancel') || detail.errMsg.includes('fail'))) {
    uni.showToast({
      title: '您已取消手机号授权',
      icon: 'none',
    })
    return
  }

  const wxPhoneCode = detail.code || ''
  const targetUserId = currentUser.value?.userId || currentUser.value?.id || wallet.value?.userId

  if (!targetUserId) {
    uni.showToast({
      title: '当前未处于有效登录态',
      icon: 'none',
    })
    return
  }

  uni.showLoading({ title: '正在绑定转正...', mask: true })
  try {
    const res = await authApi.wechatBindPhone({
      userId: targetUserId,
      code: wxPhoneCode,
      phone: detail.phoneNumber || '',
    })

    uni.hideLoading()
    if (res?.success) {
      uni.showToast({
        title: '已升级为正式会员',
        icon: 'success',
      })
      if (res.user) {
        currentUser.value = { ...currentUser.value, ...res.user, isGuest: false }
        authApi.setSession(authApi.getToken() || '', currentUser.value)
      }
      if (res.member) {
        wallet.value = { ...wallet.value, ...res.member, isGuest: false }
      } else {
        wallet.value.isGuest = false
        wallet.value.tierName = '正式会员'
      }
      // 重新拉取最新钱包与资产
      await checkAndLoadSession()
    } else {
      uni.showToast({
        title: res?.message || '授权绑定失败',
        icon: 'none',
      })
    }
  } catch (err: any) {
    uni.hideLoading()
    console.error('手机号绑定失败:', err)
    uni.showToast({
      title: err?.message || '绑定转正失败，请重试',
      icon: 'none',
    })
  }
}

// 模拟非小程序环境快速转正 (H5 / 浏览器)
const onSimulateUpgrade = async () => {
  const targetUserId = currentUser.value?.userId || currentUser.value?.id || wallet.value?.userId
  if (!targetUserId) return

  uni.showModal({
    title: '绑定手机号转正',
    editable: true,
    placeholderText: '请输入您的11位手机号',
    confirmText: '确认绑定',
    success: async (res) => {
      if (res.confirm) {
        const phone = (res.content || '').trim()
        if (!/^1[3-9]\d{9}$/.test(phone)) {
          uni.showToast({ title: '请输入正确的11位手机号', icon: 'none' })
          return
        }
        uni.showLoading({ title: '绑定中...' })
        try {
          const resp = await authApi.wechatBindPhone({ userId: targetUserId, phone })
          uni.hideLoading()
          if (resp?.success) {
            uni.showToast({ title: '升级正式会员成功', icon: 'success' })
            if (resp.user) {
              currentUser.value = { ...currentUser.value, ...resp.user, isGuest: false }
              authApi.setSession(authApi.getToken() || '', currentUser.value)
            }
            await checkAndLoadSession()
          }
        } catch (e: any) {
          uni.hideLoading()
          uni.showToast({ title: e?.message || '绑定失败', icon: 'none' })
        }
      }
    },
  })
}

// 检查并加载当前会员信息 (支持账号注销自愈检测与游客无缝切换)
const checkAndLoadSession = async () => {
  const token = authApi.getToken()
  const cachedUser = authApi.getUser()
  const cachedWallet = uni.getStorageSync('auth_wallet')
  const userId = cachedUser?.userId || cachedUser?.id

  if (!token || !userId) {
    isLoggedIn.value = false
    currentUser.value = {}
    wallet.value = {}
    isPageLoading.value = false
    return
  }

  // 先从本地缓存填充保证即时呈现
  if (cachedWallet && Object.keys(cachedWallet).length > 0) {
    wallet.value = cachedWallet
  }
  isLoggedIn.value = true
  currentUser.value = cachedUser
  profileForm.avatar = cachedUser.avatar || defaultAvatar
  profileForm.nickname = cachedUser.nickname || cachedUser.name || ''

  // 严格调用服务端 /auth/me 校验账号是否存在/已被注销/已被禁用
  try {
    const res = await authApi.getMe(userId)
    if (res && res.user) {
      isLoggedIn.value = true
      currentUser.value = res.user
      profileForm.avatar = res.user.avatar || defaultAvatar
      profileForm.nickname = res.user.nickname || res.user.name || ''
      authApi.setSession(token, res.user)
      if (res.member) {
        wallet.value = res.member
        uni.setStorageSync('auth_wallet', res.member)
      }
    }
  } catch (err: any) {
    console.warn('会员账号校验失败（可能已在后台注销或凭据失效）:', err)
    // 1. 彻底清空旧账号无效凭据与缓存
    authApi.clearSession()
    isLoggedIn.value = false
    currentUser.value = {}
    wallet.value = {}

    // 2. 微信小程序环境自动触发静默游客登录自愈
    // #ifdef MP-WEIXIN
    uni.login({
      provider: 'weixin',
      success: async (loginRes) => {
        if (loginRes.code) {
          try {
            const silentRes = await authApi.wechatSilentLogin(loginRes.code)
            if (silentRes?.accessToken && silentRes?.user) {
              authApi.setSession(silentRes.accessToken, silentRes.user)
              if (silentRes.member) {
                uni.setStorageSync('auth_wallet', silentRes.member)
                wallet.value = silentRes.member
              }
              currentUser.value = silentRes.user
              isLoggedIn.value = true
              profileForm.avatar = silentRes.user.avatar || defaultAvatar
              profileForm.nickname = silentRes.user.nickname || silentRes.user.name || ''
              uni.showToast({
                title: '原账号已注销，已切换为游客身份',
                icon: 'none',
                duration: 2500,
              })
              uni.$emit('user-login-success', silentRes.user)
            }
          } catch (e) {
            console.error('重新获取游客身份失败:', e)
          } finally {
            isPageLoading.value = false
          }
        }
      },
    })
    // #endif
  } finally {
    isPageLoading.value = false
  }
}

onLoad((options: any) => {
  if (options?.auth) {
    openAuthModal(options.auth)
  }
})

onMounted(() => {
  checkAndLoadSession()
  uni.$on('wallet-updated', checkAndLoadSession)
  uni.$on('user-login-success', checkAndLoadSession)
})

onShow(() => {
  checkAndLoadSession()
})

onUnmounted(() => {
  uni.$off('wallet-updated', checkAndLoadSession)
  uni.$off('user-login-success', checkAndLoadSession)
})

const onRefresh = async () => {
  isRefreshing.value = true
  await checkAndLoadSession()
  isRefreshing.value = false
  uni.stopPullDownRefresh()
}

onPullDownRefresh(async () => {
  await onRefresh()
})

// 打开认证弹窗
const openAuthModal = (mode: 'register' | 'pwd-login' | 'code-login' = 'pwd-login') => {
  authMode.value = mode
  lastSentCode.value = ''
  countdown.value = 0
  const pendingCode = uni.getStorageSync('pending_invite_code')
  if (pendingCode) {
    regForm.inviteCode = pendingCode
  }
  showAuthModal.value = true
}

// 发送验证码
const handleSendCode = async (email: string, scene: string) => {
  if (!email || !email.includes('@')) {
    uni.showToast({ title: '请输入有效的邮箱地址', icon: 'none' })
    return
  }
  try {
    const res = await authApi.sendCode(email, scene)
    countdown.value = 60
    isRealSent.value = !!res?.realSent
    if (res?.code) {
      lastSentCode.value = res.code
    }
    if (res?.realSent) {
      uni.showToast({ title: res.message || '验证码已发送至真实邮箱（若未收到请检查垃圾箱）', icon: 'none', duration: 3500 })
    } else {
      uni.showToast({ title: res?.message || '验证码已发送至邮箱', icon: 'none' })
    }
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (err: any) {
    // 错误在 request 拦截器中已有提示
  }
}

const onAgreeChange = (e: any) => {
  regForm.agreeTerms = e.detail.value.includes('agree')
}

// 1. 邮箱注册并自动登录
const handleRegisterSubmit = async () => {
  if (!regForm.email || !regForm.email.includes('@')) {
    uni.showToast({ title: '请输入有效的邮箱地址', icon: 'none' })
    return
  }
  if (!regForm.code) {
    uni.showToast({ title: '请输入邮箱验证码', icon: 'none' })
    return
  }
  if (!regForm.password || regForm.password.length < 6) {
    uni.showToast({ title: '密码长度不能少于6位', icon: 'none' })
    return
  }
  if (regForm.password !== regForm.confirmPassword) {
    uni.showToast({ title: '两次输入的密码不一致', icon: 'none' })
    return
  }
  if (!regForm.agreeTerms) {
    uni.showToast({ title: '请勾选同意会员服务协议', icon: 'none' })
    return
  }

  submitLoading.value = true
  try {
    const inviteCodeToUse = regForm.inviteCode?.trim() || uni.getStorageSync('pending_invite_code') || ''
    const res = await authApi.registerEmail({
      email: regForm.email,
      code: regForm.code,
      password: regForm.password,
      inviteCode: inviteCodeToUse,
    })

    if (res?.accessToken && res?.user) {
      authApi.setSession(res.accessToken, res.user)
      isLoggedIn.value = true
      currentUser.value = res.user
      wallet.value = res.member || {}
      showAuthModal.value = false
      uni.removeStorageSync('pending_invite_code')
      uni.showToast({ title: '🎉 注册成功！已为您自动登录', icon: 'none' })
      // 重新拉取最新钱包数据
      fetchWallet()
    }
  } finally {
    submitLoading.value = false
  }
}

// 2. 邮箱密码登录
const handlePwdLoginSubmit = async () => {
  if (!loginForm.email || !loginForm.password) {
    uni.showToast({ title: '请填写邮箱和密码', icon: 'none' })
    return
  }

  submitLoading.value = true
  try {
    const res = await authApi.loginEmail({
      email: loginForm.email,
      password: loginForm.password,
    })

    if (res?.accessToken && res?.user) {
      authApi.setSession(res.accessToken, res.user)
      isLoggedIn.value = true
      currentUser.value = res.user
      wallet.value = res.member || {}
      showAuthModal.value = false
      uni.showToast({ title: `欢迎回来，${res.user.nickname || res.user.name}！`, icon: 'none' })
    }
  } finally {
    submitLoading.value = false
  }
}

// 3. 邮箱免密登录
const handleCodeLoginSubmit = async () => {
  if (!codeLoginForm.email || !codeLoginForm.code) {
    uni.showToast({ title: '请填写邮箱与验证码', icon: 'none' })
    return
  }

  submitLoading.value = true
  try {
    const res = await authApi.loginEmailCode({
      email: codeLoginForm.email,
      code: codeLoginForm.code,
    })

    if (res?.accessToken && res?.user) {
      authApi.setSession(res.accessToken, res.user)
      isLoggedIn.value = true
      currentUser.value = res.user
      wallet.value = res.member || {}
      showAuthModal.value = false
      uni.showToast({ title: '免密登录成功！', icon: 'none' })
    }
  } finally {
    submitLoading.value = false
  }
}

// 4. 找回密码
const handleForgotSubmit = async () => {
  if (!forgotForm.email || !forgotForm.code || !forgotForm.newPassword) {
    uni.showToast({ title: '请完整填写表单内容', icon: 'none' })
    return
  }

  submitLoading.value = true
  try {
    const res = await authApi.resetPassword({
      email: forgotForm.email,
      code: forgotForm.code,
      newPassword: forgotForm.newPassword,
    })

    if (res?.accessToken && res?.user) {
      authApi.setSession(res.accessToken, res.user)
      isLoggedIn.value = true
      currentUser.value = res.user
      wallet.value = res.member || {}
      showAuthModal.value = false
      uni.showToast({ title: '✅ 密码重置成功，已自动登录', icon: 'none' })
    }
  } finally {
    submitLoading.value = false
  }
}

// 点击头像事件：游客无法更换头像和昵称，拦截并引导绑定手机升级为会员
const handleAvatarClick = () => {
  if (isGuestUser.value) {
    uni.showModal({
      title: '会员专属特权',
      content: '当前为游客体验身份，更换头像与昵称专属正式会员特权。请先授权绑定手机号升级为会员。',
      confirmText: '去升级',
      cancelText: '我知道了',
      success: (res) => {
        if (res.confirm) {
          // #ifndef MP-WEIXIN
          onSimulateUpgrade()
          // #endif
          // #ifdef MP-WEIXIN
          uni.showToast({
            title: '请点击上方“升级正式会员”按钮升级',
            icon: 'none',
            duration: 2500,
          })
          // #endif
        }
      },
    })
    return
  }
  showProfileEditModal.value = true
}

// 真实选择并上传头像 (调用相册/拍照并直传后端云存储)
const chooseAndUploadAvatar = () => {
  if (isGuestUser.value) {
    uni.showToast({ title: '游客无法更换头像，请先升级为正式会员', icon: 'none' })
    return
  }
  if (uploadingAvatar.value) return
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed', 'original'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const tempPath = res.tempFilePaths?.[0]
      if (!tempPath) return

      uploadingAvatar.value = true
      uni.showLoading({ title: '正在上传头像...', mask: true })
      try {
        const uploadRes = await uploadApi.uploadImage(tempPath, 'avatars')
        if (uploadRes?.url) {
          profileForm.avatar = uploadRes.url
          uni.showToast({ title: '头像上传成功', icon: 'success' })
        } else {
          uni.showToast({ title: '上传未能获取头像地址', icon: 'none' })
        }
      } catch (err: any) {
        console.error('头像上传错误:', err)
      } finally {
        uni.hideLoading()
        uploadingAvatar.value = false
      }
    },
    fail: (err) => {
      if (err.errMsg && !err.errMsg.includes('cancel')) {
        uni.showToast({ title: '打开相册/相机失败', icon: 'none' })
      }
    },
  })
}

// 5. 保存个人资料
const handleSaveProfile = async () => {
  if (isGuestUser.value) {
    uni.showToast({ title: '游客无法修改个人资料，请先升级为正式会员', icon: 'none' })
    return
  }
  if (!currentUser.value?.userId && !currentUser.value?.id) return
  submitLoading.value = true
  try {
    const res = await authApi.updateProfile({
      userId: currentUser.value.userId || currentUser.value.id,
      nickname: profileForm.nickname,
      avatar: profileForm.avatar,
      password: profileForm.password || undefined,
    })

    if (res?.user) {
      authApi.setSession(authApi.getToken(), res.user)
      currentUser.value = res.user
      if (res.member) wallet.value = res.member
      showProfileEditModal.value = false
      profileForm.password = ''
      uni.showToast({ title: '资料与密码修改成功！', icon: 'none' })
    }
  } finally {
    submitLoading.value = false
  }
}

// 6. 退出登录
const handleLogout = () => {
  uni.showModal({
    title: '确认退出',
    content: '退出后将恢复为游客状态，确定要退出登录吗？',
    confirmColor: '#111111',
    success: (res) => {
      if (res.confirm) {
        authApi.clearSession()
        isLoggedIn.value = false
        currentUser.value = {}
        wallet.value = {}
        uni.showToast({ title: '已安全退出登录', icon: 'none' })
      }
    },
  })
}

// 导航操作
const goToTopup = () => {
  uni.navigateTo({ url: '/pages/topup/index' })
}

const goToConcierge = () => {
  uni.navigateTo({ url: '/pages/concierge/index' })
}
</script>

<style scoped>
.zen-page-container {
  height: 100vh;
  background: #F8F8F7;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

/* 顶部状态栏与用户头像 */
.profile-header {
  padding: 48px 20px 20px;
  background: #FFFFFF;
  border-bottom: 1px solid #EBEBEA;
}

.user-info-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.user-avatar-wrap {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  overflow: visible;
}

.user-avatar-wrap.guest {
  background: #F3F4F6;
  border: 1px dashed #CCCCCC;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-avatar-img {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #C5A265;
}

.user-avatar-text {
  font-size: 26px;
}

.avatar-edit-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 18px;
  height: 18px;
  background: #111111;
  color: #FFFFFF;
  border-radius: 50%;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-text-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.user-name-line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-name {
  font-size: 17px;
  font-weight: 700;
  color: #111111;
}

.vip-badge-pill {
  font-size: 10px;
  font-weight: 700;
  color: #D4AF37;
  background: #111111;
  padding: 2px 7px;
  border-radius: 4px;
}

.user-id-code {
  font-size: 11px;
  color: #888888;
}

/* 滚动容器 */
.main-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
}

.content-body {
  padding: 16px 16px calc(140px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
}

.profile-skeleton-wrap {
  width: 100%;
  padding: 16px;
  box-sizing: border-box;
}

/* 游客未登录顶栏及快捷登录胶囊 */
.guest-row {
  cursor: pointer;
}

.guest-login-btn-wrap {
  margin-left: auto;
}

.btn-quick-login {
  background: #111111;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 20px;
  border: none;
  line-height: 1.4;
  white-space: nowrap;
}

.vip-badge-pill.regular {
  background: #E5E7EB;
  color: #374151;
}

/* 1. 会员卡片 */
.vip-metal-card {
  height: 185px;
  border-radius: 14px;
  background: linear-gradient(145deg, #1A1A1A 0%, #0F0F0F 100%);
  border: 1px solid rgba(212, 175, 55, 0.35);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-top-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.card-brand-box {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.card-brand-en {
  font-size: 12px;
  letter-spacing: 1.5px;
  font-weight: 700;
  color: #C5A265;
}

.card-brand-cn {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
}

.vip-badge-pill {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 20px;
  background: rgba(236, 200, 120, 0.12);
  border: 1px solid rgba(236, 200, 120, 0.35);
}

.vip-badge-pill.regular {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.linear-crown-icon {
  width: 13px;
  height: 13px;
}

.vip-badge-text {
  font-size: 11px;
  font-weight: 600;
  color: #ECC878;
  letter-spacing: 0.5px;
}

.vip-badge-pill.regular .vip-badge-text {
  color: rgba(255, 255, 255, 0.8);
}

.card-balance-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.balance-label {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 0.5px;
}

.balance-num-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.balance-currency {
  font-size: 14px;
  font-weight: 700;
  color: #FFFFFF;
}

.balance-amount {
  font-size: 26px;
  font-weight: 800;
  color: #FFFFFF;
}

.balance-estimate {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
  margin-left: 6px;
}

.card-bottom-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.card-sub-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sub-info-label {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}

.card-discount-tag {
  font-size: 10.5px;
  font-weight: 700;
  color: #111111;
  background: #C5A265;
  padding: 2px 7px;
  border-radius: 3px;
}

/* 2. 快捷入口 (两列对齐) */
.quick-nav-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.nav-item {
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  border-radius: 12px;
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.02);
  transition: all 0.2s ease;
}

.nav-item:active {
  background: #F9FAFB;
  transform: translateY(1px);
}

.nav-icon-circle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #F8F8F7;
  border: 1px solid #EBEBEA;
  display: flex;
  align-items: center;
  justify-content: center;
}

.linear-nav-icon {
  width: 22px;
  height: 22px;
}

.nav-title {
  font-size: 13px;
  font-weight: 600;
  color: #111111;
}

.nav-sub {
  font-size: 10px;
  color: #888888;
}

.vip-metal-card.regular {
  background: linear-gradient(145deg, #2D3748 0%, #1A202C 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.vip-metal-card.regular .card-brand-cn {
  color: #E2E8F0;
}

.vip-metal-card.regular .card-discount-tag {
  color: #E2E8F0;
  border-color: rgba(255, 255, 255, 0.3);
}

/* 3. 标准功能菜单列表 */
.menu-list-card {
  background: #FFFFFF;
  border-radius: 12px;
  border: 1px solid #EBEBEA;
  overflow: hidden;
}

.menu-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 16px;
  border-bottom: 1px solid #F3F4F6;
  transition: background 0.15s ease;
}

.menu-list-item:last-child {
  border-bottom: none;
}

.menu-list-item:active {
  background: #F9FAFB;
}

.menu-item-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-icon-box {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #F8F8F7;
  border: 1px solid #EEEEEC;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.linear-menu-icon {
  width: 20px;
  height: 20px;
}

.linear-avatar-icon {
  width: 28px;
  height: 28px;
}

.linear-pencil-icon {
  width: 10px;
  height: 10px;
}

.linear-arrow-icon {
  width: 14px;
  height: 14px;
  opacity: 0.6;
}

.menu-item-texts {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.item-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.menu-item-badge {
  font-size: 10px;
  color: #D4AF37;
  background: rgba(212, 175, 55, 0.12);
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 600;
}

.menu-item-badge.bound {
  color: #10B981;
  background: rgba(16, 185, 129, 0.12);
}

.label-with-tag {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.optional-tag {
  font-size: 10px;
  color: #D4AF37;
  background: rgba(212, 175, 55, 0.12);
  padding: 1px 5px;
  border-radius: 3px;
  font-weight: 600;
}

.menu-item-title {
  font-size: 14px;
  font-weight: 600;
  color: #111111;
}

.menu-item-desc {
  font-size: 11px;
  color: #888888;
}

/* 退出登录 */
.logout-btn-box {
  width: 100%;
}

.btn-logout {
  width: 100%;
  height: 42px;
  background: #FFFFFF;
  border: 1px solid #EBEBEA;
  color: #E03131;
  font-size: 13px;
  font-weight: 600;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-footer-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding-top: 10px;
}

.tip-line {
  font-size: 10px;
  color: #AAAAAA;
  text-align: center;
}

/* ================= 模态弹窗抽屉 (Modal & Drawer) ================= */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.modal-drawer {
  width: 100%;
  max-height: 90vh;
  background: #FFFFFF;
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  padding: 16px 18px calc(env(safe-area-inset-bottom, 20px) + 16px);
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-sizing: border-box;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.modal-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title {
  font-size: 16px;
  font-weight: 700;
  color: #111111;
}

.modal-close-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #F3F4F6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #666666;
}

/* Tabs */
.auth-tabs {
  display: flex;
  background: #F3F4F6;
  padding: 3px;
  border-radius: 8px;
  margin-top: 4px;
}

.auth-tab {
  flex: 1;
  padding: 7px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
}

.auth-tab.active {
  background: #FFFFFF;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}

.tab-text {
  font-size: 12px;
  font-weight: 600;
  color: #666666;
}

.auth-tab.active .tab-text {
  color: #111111;
  font-weight: 700;
}

/* 表单容器 */
.form-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.form-label {
  font-size: 11px;
  font-weight: 600;
  color: #444444;
}

.form-input {
  width: 100%;
  height: 38px;
  background: #F9F9F8;
  border: 1px solid #EBEBEA;
  border-radius: 6px;
  padding: 0 12px;
  font-size: 13px;
  box-sizing: border-box;
}

.input-with-btn {
  display: flex;
  gap: 8px;
}

.flex-1 {
  flex: 1;
}

.input-with-eye {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.input-with-eye .form-input {
  padding-right: 42px;
}

.eye-toggle-btn {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 5;
}

.eye-icon {
  width: 18px;
  height: 18px;
  opacity: 0.85;
}

.btn-send-code {
  width: 110px;
  height: 40px;
  background: #111111;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 600;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
}

.btn-send-code[disabled] {
  background: #E5E7EB;
  color: #9CA3AF;
}

.form-tip-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #EBFBEE;
  padding: 4px 10px;
  border-radius: 4px;
}

.form-tip-box.real-tip {
  background: #EFF6FF;
  border: 1px solid #DBEAFE;
}

.form-tip-box.real-tip .tip-txt {
  color: #1D4ED8;
  font-weight: 500;
}

.tip-txt {
  font-size: 11px;
  color: #2B8A3E;
  font-weight: 500;
}

.tip-link {
  font-size: 11px;
  color: #111111;
  text-decoration: underline;
  font-weight: 600;
}

.agree-row {
  margin: 2px 0;
}

.checkbox-label {
  display: flex;
  align-items: center;
}

.agree-text {
  font-size: 11px;
  color: #777777;
}

.helper-row {
  display: flex;
  justify-content: flex-end;
}

.helper-link {
  font-size: 11.5px;
  color: #111111;
  text-decoration: underline;
}

.btn-submit {
  width: 100%;
  height: 44px;
  background: #111111;
  color: #FFFFFF;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 6px;
  margin-bottom: 10px;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

/* 真实头像上传卡片 */
.avatar-upload-box {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #F9F9F8;
  border: 1px dashed #D1D5DB;
  border-radius: 10px;
  padding: 12px 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.avatar-upload-box:active {
  background: #F3F4F6;
  border-color: #111111;
}

.avatar-upload-left {
  position: relative;
  width: 64px;
  height: 64px;
  flex-shrink: 0;
}

.avatar-preview-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2px solid #FFFFFF;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.avatar-camera-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 22px;
  height: 22px;
  background: #111111;
  border-radius: 50%;
  border: 1.5px solid #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
}

.camera-icon {
  width: 12px;
  height: 12px;
}

.avatar-upload-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.upload-action-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.upload-action-text {
  font-size: 13.5px;
  font-weight: 600;
  color: #111111;
}

.upload-status-tag {
  font-size: 10.5px;
  color: #D97706;
  background: #FEF3C7;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.upload-hint-text {
  font-size: 11.5px;
  color: #888888;
  line-height: 1.4;
}

.guest-upgrade-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 14px 0 0;
  padding: 10px 14px;
  background: #1A1A1A;
  border-radius: 8px;
  border: 1px solid rgba(212, 175, 55, 0.3);
  box-sizing: border-box;
  width: 100%;
}

.upgrade-tip-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.upgrade-title {
  font-size: 13px;
  font-weight: 600;
  color: #D4AF37;
}

.upgrade-sub {
  font-size: 11px;
  color: #AAAAAA;
}

.btn-upgrade-phone {
  margin: 0;
  padding: 0 12px;
  height: 28px;
  line-height: 28px;
  font-size: 11px;
  font-weight: 600;
  background: #D4AF37;
  color: #111111;
  border-radius: 14px;
  border: none;
}


.brand-avatar-logo {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: block;
}

</style>