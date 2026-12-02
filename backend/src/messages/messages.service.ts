import { Injectable, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import * as fs from 'fs'
import * as path from 'path'
import { MessageEntity, MessageItem, MessageType } from './entities/message.entity.js'
import { CreateMessageDto } from './dto/message.dto.js'

@Injectable()
export class MessagesService implements OnModuleInit {
  constructor(
    @InjectRepository(MessageEntity)
    private readonly msgRepo: Repository<MessageEntity>
  ) {}

  async onModuleInit() {
    const count = await this.msgRepo.count()
    if (count === 0) {
      const messagesFile = path.resolve(process.cwd(), 'data', 'messages.json')
      if (fs.existsSync(messagesFile)) {
        try {
          const loaded = JSON.parse(fs.readFileSync(messagesFile, 'utf-8'))
          if (Array.isArray(loaded) && loaded.length > 0) {
            await this.msgRepo.save(loaded)
          }
        } catch (e) {
          console.warn('[MessagesService] 导入历史 messages.json 失败:', e)
        }
      }
    }
  }

  private toItem(entity: MessageEntity): MessageItem {
    return {
      id: entity.id,
      userId: entity.userId,
      type: entity.type,
      title: entity.title,
      content: entity.content,
      amount: entity.amount !== undefined && entity.amount !== null ? Number(entity.amount) : undefined,
      orderNo: entity.orderNo || undefined,
      isRead: entity.isRead,
      createdAt: entity.createdAt,
    }
  }

  async getMessages(userId: string = 'USR-ROOT'): Promise<MessageItem[]> {
    const rows = await this.msgRepo.find({
      where: [{ userId }, { userId: 'all' }],
      order: { createdAt: 'DESC' },
    })

    if (rows.length === 0) {
      const welcomeMsg = await this.createMessage({
        userId,
        type: 'register',
        title: '注册成功通知',
        content:
          '欢迎加入雅行日本 · 高端包车系统！您的会员账号已成功激活，专属出行管家已为您就位，畅享全单会员折上折与日系匠心车队保障。',
      })
      return [welcomeMsg]
    }

    return rows.map((r) => this.toItem(r))
  }

  async createMessage(dto: CreateMessageDto): Promise<MessageItem> {
    const targetUserId = dto.userId || 'USR-ROOT'
    if (dto.orderNo && dto.type) {
      const existing = await this.msgRepo.findOne({
        where: {
          orderNo: dto.orderNo,
          type: dto.type as MessageType,
          userId: targetUserId,
        },
      })
      if (existing) {
        return this.toItem(existing)
      }
    }

    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const timeStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`

    const entity = this.msgRepo.create({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(-4)}`,
      userId: targetUserId,
      type: dto.type as MessageType,
      title: dto.title,
      content: dto.content,
      amount: dto.amount,
      orderNo: dto.orderNo,
      isRead: false,
      createdAt: timeStr,
    })

    const saved = await this.msgRepo.save(entity)
    return this.toItem(saved)
  }

  async markAsRead(id: string): Promise<boolean> {
    const res = await this.msgRepo.update({ id }, { isRead: true })
    return (res.affected || 0) > 0
  }

  async markAllAsRead(userId: string = 'USR-ROOT'): Promise<number> {
    const res = await this.msgRepo
      .createQueryBuilder()
      .update(MessageEntity)
      .set({ isRead: true })
      .where('(userId = :userId OR userId = :all) AND isRead = :unread', {
        userId,
        all: 'all',
        unread: false,
      })
      .execute()
    return res.affected || 0
  }
}
