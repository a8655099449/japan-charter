import { Injectable, Logger } from '@nestjs/common'
import * as crypto from 'crypto'
import * as fs from 'fs'
import * as path from 'path'

export interface WechatPayConfig {
  appId: string
  mchId: string
  apiV3Key: string
  serialNo: string
  notifyUrl: string
  privateKey: string
}

export interface MiniProgramPayParams {
  appId: string
  timeStamp: string
  nonceStr: string
  package: string
  signType: string
  paySign: string
}

@Injectable()
export class WechatPayService {
  private readonly logger = new Logger(WechatPayService.name)

  private readonly config: WechatPayConfig = {
    appId: 'wx9be83375e4621755',
    mchId: '1002703433',
    apiV3Key: 'NagioCharter2026VipPayV3Key92111',
    serialNo: '6AE1B2B72D4BAD9FAE6571F6B688E1986BE999E5',
    notifyUrl: 'https://charter.kkjss.top/api/wallet/pay/notify',
    privateKey: `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC1XpWWHQ0qy2CL
x8DIbugbo/GwVRaMlUXagwJR4DwAYrCY9Quybd2/ZYizSJXc/A9MUdNKwFI92gBR
F3+vKJbmUNq7OAzxOoK/KAL4IF6yD9CKKnm/3wFtOqwRaxBNbJiyAzlvp2G2gIIf
ySuOdytqRuUTGd6BLXkp00DO8PLDuIQVAeBw6n0T71X8nWPfqToZltswZ67XrHK8
x6Bda3QHlBipxCUUr54X+paRhtv3xzv6sW8yDOsX5EcztRAxXFErq34R93ofkIDf
YWA2Tf/0/zp1hT/whKDmO7LQEvYKuiZzG7BiRt54WsS7ayhDV75oIJ0VK0v6h85w
MJdXGNOBAgMBAAECggEBAK15VmJKTznLZQDNgpszWVZ2rMkX2YWFkVa7UBC4BSvp
OThTyWhUpXBX0TSKDK1dedRpv0sUQJVgWkU10K7ch9irJUtFBTwF1uC3iH+Dlo+B
iNleXy0iQ98R61qNqP4lDLfXVaxx0IgayltUsxCE80WnoZtvdt7fe7CBms9Urx57
Vb3RiIitR8H3JNFAjam225BzK9eHjhs8I+SJVvqbNBBwl3lNJejO9ZCVye1F2oSP
heq3zNN1s+ztkXq0ysiRs8IoC8YcBWg3Rql7VPhmWc78zKpC7YcbduYSG0anBE8D
jzWRiGtU4+WZ4MYyTuoVYN6THwZ9VOkBaHeXDdkZc3ECgYEA2k4yuGgEZhQrbD3J
EiUDErwp2abm8G+VYa0M7PG9raE4sk2ncaQPmubCULyw8YnFZPlgH1AL8bbQVNyN
vBJNe23A9p2sNyFn6j22h26wkWyc0oqUz4qQslGqQU+OQ+Xn3/Yr2XRswLtMX7zh
WartAhVvwTKXWpwY83b6vFkWha8CgYEA1K+yZUTgd/B+5hnUw8bypkw6sLIuiOlU
o+bzKORw9juacMIP3Tgdl94B4Vph7oD7LlgWQnUuFICdz9Z/w96ku1wlgpwruBI/
uYFtsQTtKIcmB6NCSGZO5f9qza60+QRcy3UsngtAVUU5oD6Lz9GoIVguBKL25FLC
fTvlP4oCtc8CgYBY/roEnTr11lEhbkqzH+2RzK2O8lCBQiv2xtJXIfG+f9QaNDgH
xucpsdsTiOjlftG+6T67ZSmJX4qsncEWI6v8nnCk2QBk9TRktMXdjk1i65E+74nc
1dNJLqumtmT73xTZI4UawDC5nWF0Qg7oPBsk11JYw2QaZzpwvldXQ0ZANwKBgQCs
TU5D9mG3KRFVDlYs6O7JRHZDkYZbilP0mHQji7Xr9Wtvr/e0KvLmhoeVbmhqFPno
mJon6tCS8YNnzgkhwCxKUSNeRXCxpa8UdMNNpoUO0TZA98UJ7EA82ghHayLXne4j
MeEchFbw/azqoeEYUmxX3x0gynkjjdxcInrdV8xMRwKBgEIVxYbztygPzI20bilV
7f1R768mcMOKpQ8r/29JcMcbJ7b5hy6VizWG/ZuXOjb3TjfXMgjCdONlmDG4wMrB
50ugW06twRGgHAwokUkxQnAYdRTsZ/5z2kUkNeku9jCLVWl14ADPr8SFwpx2bfLQ
QwKa22cn2J70opbjRo33EHHn
-----END PRIVATE KEY-----`,
  }

  /**
   * 获取商户私钥 (支持从文件覆盖或内置常量)
   */
  private getPrivateKey(): string {
    const candidatePaths = [
      path.resolve(process.cwd(), 'certs', 'apiclient_key.pem'),
      path.resolve(process.cwd(), 'data', 'certs', 'apiclient_key.pem'),
      path.resolve(__dirname, '..', '..', 'certs', 'apiclient_key.pem'),
    ]
    for (const p of candidatePaths) {
      if (fs.existsSync(p)) {
        try {
          return fs.readFileSync(p, 'utf8')
        } catch {}
      }
    }
    return this.config.privateKey
  }

  /**
   * 生成微信支付 APIv3 Authorization 签名请求头
   */
  private generateAuthHeader(method: string, urlPath: string, body = ''): string {
    const timestamp = Math.floor(Date.now() / 1000).toString()
    const nonce = crypto.randomBytes(16).toString('hex')
    const signPayload = `${method}\n${urlPath}\n${timestamp}\n${nonce}\n${body}\n`

    const signer = crypto.createSign('RSA-SHA256')
    signer.update(signPayload)
    const signature = signer.sign(this.getPrivateKey(), 'base64')

    return `WECHATPAY2-SHA256-RSA2048 mchid="${this.config.mchId}",nonce_str="${nonce}",signature="${signature}",timestamp="${timestamp}",serial_no="${this.config.serialNo}"`
  }

  /**
   * 发起 JSAPI 统一下单 (小程序支付)
   */
  async createJsapiOrder(params: {
    outTradeNo: string
    amountCny: number
    description: string
    openid: string
  }): Promise<{ prepayId: string; payParams: MiniProgramPayParams }> {
    const urlPath = '/v3/pay/transactions/jsapi'
    const totalFen = Math.max(1, Math.round(params.amountCny * 100))

    const requestBody = JSON.stringify({
      appid: this.config.appId,
      mchid: this.config.mchId,
      description: params.description || 'NAGIO-尊享会员储值',
      out_trade_no: params.outTradeNo,
      notify_url: this.config.notifyUrl,
      amount: {
        total: totalFen,
        currency: 'CNY',
      },
      payer: {
        openid: params.openid,
      },
    })

    const authHeader = this.generateAuthHeader('POST', urlPath, requestBody)

    this.logger.log(`发起微信支付 JSAPI 下单: 单号=${params.outTradeNo}, 金额=¥${params.amountCny} (${totalFen}分), openid=${params.openid}`)

    const res = await fetch(`https://api.mch.weixin.qq.com${urlPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'NagioCharterServer/1.0',
        Authorization: authHeader,
      },
      body: requestBody,
    })

    const data: any = await res.json()
    if (!res.ok || !data.prepay_id) {
      this.logger.error(`微信支付下单失败 (HTTP ${res.status}): ${JSON.stringify(data)}`)
      throw new Error(data.message || data.detail || '微信支付统一下单失败')
    }

    const prepayId = data.prepay_id
    this.logger.log(`微信支付下单成功: prepay_id=${prepayId}`)

    // 生成小程序调起支付所需签名参数
    const timeStamp = Math.floor(Date.now() / 1000).toString()
    const nonceStr = crypto.randomBytes(16).toString('hex')
    const packageVal = `prepay_id=${prepayId}`
    const paySignPayload = `${this.config.appId}\n${timeStamp}\n${nonceStr}\n${packageVal}\n`

    const paySigner = crypto.createSign('RSA-SHA256')
    paySigner.update(paySignPayload)
    const paySign = paySigner.sign(this.getPrivateKey(), 'base64')

    const payParams: MiniProgramPayParams = {
      appId: this.config.appId,
      timeStamp,
      nonceStr,
      package: packageVal,
      signType: 'RSA',
      paySign,
    }

    return { prepayId, payParams }
  }

  /**
   * 主动查询微信支付订单状态
   */
  async queryOrder(outTradeNo: string): Promise<any> {
    const urlPath = `/v3/pay/transactions/out-trade-no/${encodeURIComponent(outTradeNo)}?mchid=${this.config.mchId}`
    const authHeader = this.generateAuthHeader('GET', urlPath, '')

    try {
      const res = await fetch(`https://api.mch.weixin.qq.com${urlPath}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'NagioCharterServer/1.0',
          Authorization: authHeader,
        },
      })
      const data: any = await res.json()
      return data
    } catch (e: any) {
      this.logger.error(`查询微信订单失败: ${outTradeNo}`, e)
      return null
    }
  }

  /**
   * 解密微信支付回调通知数据 (AEAD_AES_256_GCM)
   */
  decryptNotification(resource: {
    ciphertext: string
    nonce: string
    associated_data?: string
  }): any {
    try {
      const ciphertext = Buffer.from(resource.ciphertext, 'base64')
      const authTag = ciphertext.subarray(ciphertext.length - 16)
      const data = ciphertext.subarray(0, ciphertext.length - 16)

      const decipher = crypto.createDecipheriv('aes-256-gcm', this.config.apiV3Key, resource.nonce)
      decipher.setAuthTag(authTag)
      if (resource.associated_data) {
        decipher.setAAD(Buffer.from(resource.associated_data))
      }

      const decrypted = Buffer.concat([decipher.update(data), decipher.final()])
      return JSON.parse(decrypted.toString('utf8'))
    } catch (err: any) {
      this.logger.error(`解密微信回调通知异常: ${err.message}`, err)
      throw new Error(`解密失败: ${err.message}`)
    }
  }

  /**
   * 发起微信支付国内退款申请 (APIv3)
   */
  async createRefund(params: {
    outTradeNo: string
    outRefundNo: string
    refundAmountCny: number
    totalAmountCny: number
    reason?: string
  }): Promise<any> {
    const urlPath = '/v3/refund/domestic/refunds'
    const refundFen = Math.max(1, Math.round(params.refundAmountCny * 100))
    const totalFen = Math.max(1, Math.round(params.totalAmountCny * 100))

    const requestBody = JSON.stringify({
      out_trade_no: params.outTradeNo,
      out_refund_no: params.outRefundNo,
      reason: params.reason || '客户申请储值退款',
      amount: {
        refund: refundFen,
        total: totalFen,
        currency: 'CNY',
      },
    })

    const authHeader = this.generateAuthHeader('POST', urlPath, requestBody)

    this.logger.log(`发起微信支付原路退款: 原单号=${params.outTradeNo}, 退款单号=${params.outRefundNo}, 金额=¥${params.refundAmountCny} (${refundFen}分)`)

    const res = await fetch(`https://api.mch.weixin.qq.com${urlPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'NagioCharterServer/1.0',
        Authorization: authHeader,
      },
      body: requestBody,
    })

    const data: any = await res.json()
    if (!res.ok) {
      this.logger.error(`微信退款失败 (HTTP ${res.status}): ${JSON.stringify(data)}`)
      throw new Error(data.message || data.detail || '微信退款接口调用失败')
    }

    this.logger.log(`微信退款已受理: refund_id=${data.refund_id}, status=${data.status}`)
    return data
  }

  /**
   * 查询退款状态
   */
  async queryRefund(outRefundNo: string): Promise<any> {
    const urlPath = `/v3/refund/domestic/refunds/${encodeURIComponent(outRefundNo)}`
    const authHeader = this.generateAuthHeader('GET', urlPath, '')

    try {
      const res = await fetch(`https://api.mch.weixin.qq.com${urlPath}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'NagioCharterServer/1.0',
          Authorization: authHeader,
        },
      })
      return await res.json()
    } catch (e: any) {
      this.logger.error(`查询微信退款单失败: ${outRefundNo}`, e)
      return null
    }
  }
}
