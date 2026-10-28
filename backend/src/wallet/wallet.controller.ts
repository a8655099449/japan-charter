import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger'
import { WalletService } from './wallet.service.js'
import { CreateRechargeDto, MockPayDto, DeductWalletDto } from './dto/recharge.dto.js'

@ApiTags('会员钱包与储值充值')
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get('tiers')
  @ApiOperation({ summary: '获取会员储值充值礼遇档位列表' })
  getTiers() {
    return this.walletService.getTiers()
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

  @Post('recharge')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发起会员储值充值 (生成充值订单与微信收银台参数)' })
  createRecharge(@Body() dto: CreateRechargeDto, @Query('userId') currentUserId?: string) {
    return this.walletService.createRechargeOrder(dto, currentUserId)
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
}
