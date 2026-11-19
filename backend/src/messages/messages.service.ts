import { Injectable } from '@nestjs/common'
import * as fs from 'fs'
import * as path from 'path'
import { MessageItem, MessageType } from './entities/message.entity.js'
import { CreateMessageDto } from './dto/message.dto.js'

@Injectable()
export class MessagesService {
  private messages: MessageItem[] = []

  constructor() {
    this.loadData()
  }

  private get dataDir() {
    return path.resolve(process.cwd(), 'data')
  }

  private get messagesFile() {
    return path.join(this.dataDir, 'messages.json')
  }

  private loadData() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true })
      }
      if (fs.existsSync(this.messagesFile)) {
        const raw = fs.readFileSync(this.messagesFile, 'utf-8')
        this.messages = JSON.parse(raw)
      } else {
        this.messages = []
      }
    } catch (e) {
      console.warn('[MessagesService] 加载持久化消息数据异常，初始化为空数据:', e)
      this.messages = []
    }
  }

  private saveData() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true })
      }
      fs.writeFileSync(this.messagesFile, JSON.stringify(this.messages, null, 2), 'utf-8')
    } catch (e) {
      console.error('[MessagesService] 保存消息数据失败:', e)
    }
  }

  /**
   * 获取指定会员的消息列表 (按时间降序)
   * 自动同步补齐历史成功充值流水与欢迎消息
   */
  getMessages(userId: string = 'USR-ROOT'): MessageItem[] {
    // 自动补齐漏发的充值通知 (例如历史通过真实微信支付成功到账的充值流水)
    try {
      const txFile = path.join(this.dataDir, 'transactions.json')
      if (fs.existsSync(txFile)) {
        const raw = fs.readFileSync(txFile, 'utf-8')
        const allTx = JSON.parse(raw)
        let backfillCount = 0
        if (Array.isArray(allTx)) {
          for (const tx of allTx) {
            if (
              (tx.userId === userId || userId === 'all') &&
              tx.type === 'recharge' &&
              tx.status === 'success' &&
              tx.orderNo
            ) {
              const alreadyHas = this.messages.some(
                (m) => m.orderNo === tx.orderNo && m.type === 'recharge'
              )
              if (!alreadyHas) {
                const amt = Number(tx.amount || 0)
                const isReal = tx.isRealPay || tx.note?.includes('微信官方')
                const newMsg: MessageItem = {
                  id: `msg_auto_${tx.orderNo}`,
                  userId: tx.userId || userId,
                  type: 'recharge',
                  title: isReal ? '微信充值到账通知' : '储值充值成功通知',
                  content: `您的微信支付充值 ¥${amt.toLocaleString()} 元已成功到账！储值本金已实时存入账户并计入累计成长值。`,
                  amount: amt,
                  orderNo: tx.orderNo,
                  isRead: false,
                  createdAt:
                    tx.completedAt ||
                    tx.createdAt ||
                    new Date().toISOString().replace('T', ' ').substring(0, 19),
                }
                this.messages.unshift(newMsg)
                backfillCount++
              }
            }
          }
          if (backfillCount > 0) {
            this.saveData()
          }
        }
      }
    } catch (e) {
      console.warn('[MessagesService] 自动补齐流水通知容错:', e)
    }

    const userMsgs = this.messages.filter((m) => m.userId === userId || m.userId === 'all')

    // 若无消息，自动补齐注册成功消息
    if (userMsgs.length === 0) {
      const welcomeMsg = this.createMessage({
        userId,
        type: 'register',
        title: '注册成功通知',
        content:
          '欢迎加入雅行日本 · 高端包车系统！您的会员账号已成功激活，专属出行管家已为您就位，畅享全单会员折上折与日系匠心车队保障。',
      })
      return [welcomeMsg]
    }

    return userMsgs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  /**
   * 创建并持久化一条消息 (防重保护)
   */
  createMessage(dto: CreateMessageDto): MessageItem {
    // 防重拦截：若相同 orderNo 与 type 已存在，则不重复生成消息
    if (dto.orderNo && dto.type) {
      const existing = this.messages.find(
        (m) => m.orderNo === dto.orderNo && m.type === dto.type && m.userId === (dto.userId || 'USR-ROOT')
      )
      if (existing) {
        return existing
      }
    }

    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const timeStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`

    const newMsg: MessageItem = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(-4)}`,
      userId: dto.userId || 'USR-ROOT',
      type: dto.type as MessageType,
      title: dto.title,
      content: dto.content,
      amount: dto.amount,
      orderNo: dto.orderNo,
      isRead: false,
      createdAt: timeStr,
    }

    this.messages.unshift(newMsg)
    this.saveData()
    return newMsg
  }

  /**
   * 将单条消息标为已读
   */
  markAsRead(id: string): boolean {
    const msg = this.messages.find((m) => m.id === id)
    if (msg) {
      msg.isRead = true
      this.saveData()
      return true
    }
    return false
  }

  /**
   * 将用户的所有消息标为已读
   */
  markAllAsRead(userId: string = 'USR-ROOT'): number {
    let count = 0
    for (const m of this.messages) {
      if ((m.userId === userId || m.userId === 'all') && !m.isRead) {
        m.isRead = true
        count++
      }
    }
    if (count > 0) {
      this.saveData()
    }
    return count
  }
}
