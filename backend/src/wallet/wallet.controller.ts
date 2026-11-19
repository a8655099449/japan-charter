import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { WalletService } from './wallet.service.js'
import { CreateRechargeDto, MockPayDto, DeductWalletDto, RefundOrderDto } from './dto/recharge.dto.js'

@ApiTags('会员钱包与储值充值')
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

    @Get('tiers')
  @ApiOperation({ summary: '获取会员储值充值档位列表' })
  getTiers() {
    return this.walletService.getTiers()
  }

  @Get('admin/tiers')
  @ApiOperation({ summary: '管理端获取全量储值档位' })
  getAdminTiers() {
    return this.walletService.getAdminTiers()
  }

  @Post('admin/tiers')
  @ApiOperation({ summary: '管理端创建储值档位' })
  createTier(@Body() body: any) {
    return this.walletService.createTier(body)
  }

  @Put('admin/tiers/:id')
  @ApiOperation({ summary: '管理端更新储值档位' })
  updateTier(@Param('id') id: string, @Body() body: any) {
    return this.walletService.updateTier(id, body)
  }

  @Delete('admin/tiers/:id')
  @ApiOperation({ summary: '管理端删除储值档位' })
  deleteTier(@Param('id') id: string) {
    return this.walletService.deleteTier(id)
  }

  @Patch('admin/tiers/:id/toggle')
  @ApiOperation({ summary: '管理端切换储值档位启用状态' })
  toggleTier(@Param('id') id: string) {
    return this.walletService.toggleTier(id)
  }

  @Get('discount-tiers')
  @ApiOperation({ summary: '获取已启用的充值折扣档位列表' })
  getDiscountTiers() {
    return this.walletService.getDiscountTiers()
  }

  @Get('admin/discount-tiers')
  @ApiOperation({ summary: '管理端获取全量折扣档位' })
  getAdminDiscountTiers() {
    return this.walletService.getAdminDiscountTiers()
  }

  @Post('admin/discount-tiers')
  @ApiOperation({ summary: '管理端创建折扣档位' })
  createDiscountTier(@Body() body: any) {
    return this.walletService.createDiscountTier(body)
  }

  @Put('admin/discount-tiers/:id')
  @ApiOperation({ summary: '管理端更新折扣档位' })
  updateDiscountTier(@Param('id') id: string, @Body() body: any) {
    return this.walletService.updateDiscountTier(id, body)
  }

  @Delete('admin/discount-tiers/:id')
  @ApiOperation({ summary: '管理端删除折扣档位' })
  deleteDiscountTier(@Param('id') id: string) {
    return this.walletService.deleteDiscountTier(id)
  }

  @Patch('admin/discount-tiers/:id/toggle')
  @ApiOperation({ summary: '管理端切换折扣档位启用状态' })
  toggleDiscountTier(@Param('id') id: string) {
    return this.walletService.toggleDiscountTier(id)
  }

  @Get()
  @ApiOperation({ summary: '获取用户当前钱包信息与可用余额' })
  @ApiQuery({ name: 'userId', required: false, description: '目标用户ID，缺省则为当前用户' })
  getWallet(@Query('userId') userId?: string) {
    return this.walletService.getWallet(userId || 'USR-ROOT')
  }

  @Get('all')
  @ApiOperation({ summary: '中后台查询所有会员钱包列表' })
  getAllWallets() {
    return this.walletService.getAllWallets()
  }

  @Get('transactions')
  @ApiOperation({ summary: '查询会员钱包储值与消费交易明细流水' })
  @ApiQuery({ name: 'userId', required: false, description: '用户ID，不传查全部' })
  getTransactions(@Query('userId') userId?: string) {
    return this.walletService.getTransactions(userId)
  }

  @Get('orders')
  @ApiOperation({ summary: '中后台查询全量包车预约行程订单与调度状态' })
  @ApiQuery({ name: 'userId', required: false, description: '用户ID，不传查全部' })
  getCharterOrders(@Query('userId') userId?: string) {
    return this.walletService.getCharterOrders(userId)
  }

  @Post('recharge')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发起会员储值充值 (生成充值订单与微信收银台参数)' })
  createRecharge(@Body() dto: CreateRechargeDto, @Query('userId') currentUserId?: string) {
    return this.walletService.createRechargeOrder(dto, currentUserId)
  }

  @Post('pay/notify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '【微信支付官方回调通知】接收微信支付 APIv3 异步回调报文并自动入账' })
  handleWechatPayNotify(@Body() body: any) {
    return this.walletService.handleWechatPayNotify(body)
  }

  @Get('order/:orderNo/status')
  @ApiOperation({ summary: '主动同步查询充值订单状态 (微信官方接口对账)' })
  syncOrderStatus(@Param('orderNo') orderNo: string) {
    return this.walletService.syncOrderStatus(orderNo)
  }

  @Get('stats')
  @ApiOperation({ summary: '获取财务账单与资金流水大盘统计' })
  getTransactionStats() {
    return this.walletService.getTransactionStats()
  }

  @Post('refund')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '处理充值订单原路退款 (微信支付 APIv3 / 系统退款)' })
  processRefund(@Body() dto: RefundOrderDto) {
    return this.walletService.processRefund(dto)
  }

  @Post('mock-pay')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '【方案一 Mock 微信支付】模拟微信支付成功/取消回调通知' })
  mockPay(@Body() dto: MockPayDto) {
    return this.walletService.mockCompletePayment(dto)
  }

  @Post('deduct')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '账户储值余额扣减 (用于包车预约下单抵扣)' })
  deductWallet(@Body() dto: DeductWalletDto, @Query('userId') currentUserId?: string) {
    return this.walletService.deductWallet(dto, currentUserId)
  }

  @Post('manual-recharge')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '中后台管理员手动充值/调额' })
  manualRecharge(@Body() dto: { userId: string; amount: number; bonusAmount?: number; note?: string }) {
    return this.walletService.manualRecharge(dto)
  }

  @Put('member/:userId')
  @ApiOperation({ summary: '中后台修改会员信息与折扣' })
  updateMember(
    @Param('userId') userId: string,
    @Body() dto: { userName?: string; tierName?: string; discountRate?: number; vipCardNo?: string }
  ) {
    return this.walletService.updateMember(userId, dto)
  }

  @Post('member')
  @ApiOperation({ summary: '中后台新建会员' })
  createMember(
    @Body()
    dto: {
      username: string
      userName: string
      tierName?: string
      discountRate?: number
      initialBalance?: number
      initialBonus?: number
    }
  ) {
    return this.walletService.createMember(dto)
  }

  @Post('member/:userId/reset-password')
  @ApiOperation({ summary: '中后台管理员辅助重置会员密码' })
  adminResetPassword(
    @Param('userId') userId: string,
    @Body() body: { newPassword?: string }
  ) {
    return this.walletService.adminResetPassword(userId, body?.newPassword)
  }

  @Post('wechat-silent-login')
  @ApiOperation({ summary: '微信小程序静默登录' })
  wechatSilentLogin(@Body() body: { code: string }) {
    return this.walletService.wechatSilentLogin(body.code)
  }

  @Post('wechat-bind-phone')
  @ApiOperation({ summary: '微信小程序授权手机号转正' })
  async bindWechatPhone(@Body() body: { userId: string; phone?: string; code?: string }) {
    return this.walletService.bindWechatPhone(body.userId, body.phone, body.code)
  }

  @Patch('member/:userId/status')
  @ApiOperation({ summary: '启用/禁用会员账号' })
  toggleMemberStatus(
    @Param('userId') userId: string,
    @Body() body: { status: 'active' | 'disabled' }
  ) {
    return this.walletService.toggleMemberStatus(userId, body.status)
  }

  @Delete('member/:userId')
  @ApiOperation({ summary: '彻底删除/注销会员账号' })
  deleteMember(@Param('userId') userId: string) {
    return this.walletService.deleteMember(userId)
  }

  // ================= 邀请功能与会员绑定 =================
  @Get('invite/profile')
  @ApiOperation({ summary: '获取当前用户的邀请与绑定档案' })
  @ApiQuery({ name: 'userId', required: false, description: '目标用户ID，缺省则为当前用户' })
  getInviteProfile(@Query('userId') userId?: string) {
    return this.walletService.getInviteProfile(userId || 'USR-ROOT')
  }

  @Get('invite/verify')
  @ApiOperation({ summary: '校验邀请码真实性并检索邀请人身份' })
  @ApiQuery({ name: 'code', required: true, description: '待验证的邀请码' })
  verifyInviteCode(@Query('code') code: string) {
    return this.walletService.verifyInviteCode(code)
  }

  @Post('invite/bind')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '提交绑定邀请人成为会员' })
  bindInviteCode(
    @Body() body: { userId?: string; inviteCode: string; isRegistration?: boolean },
    @Query('userId') queryUserId?: string,
  ) {
    const targetUserId = body?.userId || queryUserId || 'USR-ROOT'
    return this.walletService.bindInviteCode(targetUserId, body.inviteCode, body?.isRegistration || false)
  }
}
