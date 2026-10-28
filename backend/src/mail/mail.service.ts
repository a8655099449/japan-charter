import { Injectable, Logger } from '@nestjs/common'
import nodemailer, { type Transporter } from 'nodemailer'

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name)
  private transporter: Transporter | null = null

  constructor() {
    this.initTransporter()
  }

  private initTransporter() {
    const host = process.env.SMTP_HOST || 'smtp.qq.com'
    const port = Number(process.env.SMTP_PORT || 465)
    const secure = process.env.SMTP_SECURE !== 'false'
    const user = process.env.SMTP_USER || ''
    const pass = process.env.SMTP_PASS || ''

    if (user && pass) {
      try {
        this.transporter = nodemailer.createTransport({
          host,
          port,
          secure,
          auth: { user, pass },
          tls: { rejectUnauthorized: false },
        })
        this.logger.log(`[MailService] SMTP 邮件发送服务已就绪 (${host}:${port}, 用户: ${user})`)
      } catch (err: any) {
        this.logger.error(`[MailService] 初始化 SMTP 传输器失败: ${err.message}`)
        this.transporter = null
      }
    } else {
      this.logger.warn(`[MailService] 未配置 SMTP_USER 或 SMTP_PASS，将处于开发模拟模式`)
    }
  }

  /**
   * 发送真实邮箱验证码邮件
   */
  async sendVerificationCode(to: string, code: string, scene: string = 'auth'): Promise<{ success: boolean; realSent: boolean; message: string }> {
    let sceneText = '会员身份验证'
    if (scene === 'register') sceneText = '新会员注册开卡'
    else if (scene === 'login' || scene === 'code-login') sceneText = '会员免密快捷登录'
    else if (scene === 'forgot') sceneText = '找回重置会员密码'

    // 重新检测环境并尝试初始化（支持热载配置）
    if (!this.transporter && process.env.SMTP_USER && process.env.SMTP_PASS) {
      this.initTransporter()
    }

    if (!this.transporter) {
      this.logger.warn(`[MailService] 尚未配置有效 SMTP 发信授权凭据，当前以开发模式运行: ${to} -> ${code}`)
      return {
        success: true,
        realSent: false,
        message: `验证码已生成：${code}（请配置 SMTP_USER 和 SMTP_PASS 即可直发真实邮箱）`,
      }
    }

    const user = process.env.SMTP_USER || ''
    const fromName = process.env.SMTP_FROM_NAME || '創専 JAPAN CHARTER'
    const from = process.env.SMTP_FROM || `"${fromName}" <${user}>`

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>【創専 JAPAN CHARTER】验证码</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; background-color: #F8F8F7; margin: 0; padding: 30px 15px; }
    .email-container { max-width: 540px; margin: 0 auto; background: #FFFFFF; border-radius: 14px; overflow: hidden; border: 1px solid #EBEBEA; box-shadow: 0 4px 16px rgba(0,0,0,0.04); }
    .email-header { background: #111111; padding: 28px 24px; text-align: center; }
    .brand-title { color: #D4AF37; font-size: 19px; font-weight: 700; letter-spacing: 2px; margin: 0; }
    .brand-sub { color: #888888; font-size: 11px; margin-top: 4px; letter-spacing: 1px; }
    .email-body { padding: 32px 28px; }
    .greeting { font-size: 15px; color: #111111; font-weight: 600; margin-bottom: 12px; }
    .desc { font-size: 13.5px; color: #555555; line-height: 1.6; margin-bottom: 24px; }
    .code-box { background: #F8F8F7; border: 1px solid #EBEBEA; border-radius: 10px; padding: 20px; text-align: center; margin-bottom: 24px; }
    .code-num { font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #111111; font-family: monospace; }
    .code-tip { font-size: 11.5px; color: #888888; margin-top: 8px; }
    .security-note { font-size: 12px; color: #999999; line-height: 1.6; border-top: 1px solid #F0F0EF; padding-top: 20px; }
    .email-footer { background: #FAF9F8; padding: 18px 20px; text-align: center; border-top: 1px solid #EBEBEA; }
    .footer-text { font-size: 11px; color: #AAAAAA; margin: 0; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="email-header">
      <h1 class="brand-title">MIYABI JAPAN · 創専</h1>
      <div class="brand-sub">高端包车 & 尊享私人订制</div>
    </div>
    <div class="email-body">
      <div class="greeting">尊敬的贵宾，您好：</div>
      <div class="desc">您正在进行【<strong>${sceneText}</strong>】操作，您的专属安全验证码如下：</div>
      
      <div class="code-box">
        <div class="code-num">${code}</div>
        <div class="code-tip">（验证码在 10 分钟内有效，请在页面中及时填入）</div>
      </div>
      
      <div class="security-note">
        · 如非您本人操作，请忽略此邮件，您的账号资产非常安全。<br>
        · 創専工作人员绝不会向您索取该验证码，请切勿泄露给任何第三方。
      </div>
    </div>
    <div class="email-footer">
      <p class="footer-text">創専 JAPAN CHARTER · 雅行日本 营运中心<br>日本国土交通省正规绿牌资质车队保障</p>
    </div>
  </div>
</body>
</html>
`

    try {
      const info = await this.transporter.sendMail({
        from,
        to,
        subject: `【創専 JAPAN CHARTER】您的${sceneText}安全验证码: ${code}`,
        text: `【創専 JAPAN CHARTER】\n\n尊敬的会员：\n您正在进行「${sceneText}」操作，您的专属安全验证码为：${code}\n\n该验证码 10 分钟内有效，请勿将验证码告知他人。\n若非您本人操作，请忽略此邮件。\n\n創専 JAPAN CHARTER 营运中心`,
        html: htmlContent,
        headers: {
          'X-Priority': '1',
          'X-MSMail-Priority': 'High',
          'Importance': 'high',
        },
      })
      this.logger.log(`[MailService] 真实邮件发送成功至: ${to}, MessageId: ${info.messageId}`)
      return {
        success: true,
        realSent: true,
        message: `验证码已发送至邮箱：${to}（若未收到请检查垃圾箱）`,
      }
    } catch (err: any) {
      this.logger.error(`[MailService] 发送真实邮件失败至 ${to}: ${err.message}`)
      return {
        success: true, // 保持流程不中断
        realSent: false,
        message: `发信服务异常 (${err.message})，备用验证码已生成`,
      }
    }
  }
}
