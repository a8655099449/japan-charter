import { Injectable, BadRequestException } from '@nestjs/common'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import * as path from 'path'
import * as crypto from 'crypto'

export interface MulterFile {
  fieldname: string
  originalname: string
  encoding: string
  mimetype: string
  size: number
  buffer: Buffer
  destination?: string
  filename?: string
  path?: string
}

export interface UploadResult {
  url: string
  key: string
  size: number
  mimetype: string
  originalName: string
}

@Injectable()
export class UploadService {
  private s3Client: S3Client
  private bucket: string
  private publicBaseUrl: string

  constructor() {
    // MinIO S3 客户端配置
    const endpoint = process.env.MINIO_ENDPOINT || 'http://127.0.0.1:9000'
    const accessKeyId = process.env.MINIO_ACCESS_KEY || 'minioadmin'
    const secretAccessKey = process.env.MINIO_SECRET_KEY || 'AdminCharter2026'
    this.bucket = process.env.MINIO_BUCKET || 'japan-charter'
    this.publicBaseUrl = process.env.PUBLIC_STORAGE_URL || 'https://charter.kkjss.top/storage'

    this.s3Client = new S3Client({
      endpoint,
      region: 'us-east-1',
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      forcePathStyle: true, // MinIO 必须开启 path-style
    })
  }

  /**
   * 上传单张图片
   */
  async uploadImage(file: MulterFile, subFolder = 'images'): Promise<UploadResult> {
    if (!file) {
      throw new BadRequestException('未检测到上传文件')
    }

    // 格式校验
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(`不支持的图片格式: ${file.mimetype}，仅支持 JPG/PNG/WEBP/GIF/SVG`)
    }

    // 大小校验 (默认 10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      throw new BadRequestException('上传图片超过大小限制 (10MB)')
    }

    // 生成按年月分组的唯一文件名
    const now = new Date()
    const yearMonth = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
    const ext = path.extname(file.originalname) || '.jpg'
    const randomHex = crypto.randomBytes(6).toString('hex')
    const key = `${subFolder}/${yearMonth}/${Date.now()}_${randomHex}${ext}`

    try {
      // 执行 S3 PutObject 上传
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
          ContentLength: file.size,
        }),
      )

      const url = `${this.publicBaseUrl}/${key}`
      return {
        url,
        key,
        size: file.size,
        mimetype: file.mimetype,
        originalName: file.originalname,
      }
    } catch (err: any) {
      throw new BadRequestException(`MinIO 文件上传失败: ${err.message}`)
    }
  }

  /**
   * 上传单个视频文件 (最大 300MB)
   */
  async uploadVideo(file: MulterFile, subFolder = 'videos'): Promise<UploadResult> {
    if (!file) {
      throw new BadRequestException('未检测到上传视频文件')
    }

    // 视频格式与扩展名校验
    const allowedMimeTypes = [
      'video/mp4',
      'video/webm',
      'video/quicktime',
      'video/x-msvideo',
      'video/mpeg',
      'video/ogg',
      'video/3gpp',
      'video/x-matroska',
    ]

    const ext = path.extname(file.originalname).toLowerCase() || '.mp4'
    const allowedExts = ['.mp4', '.mov', '.webm', '.avi', '.m4v', '.mkv', '.3gp']
    const isVideoMime = allowedMimeTypes.includes(file.mimetype) || file.mimetype.startsWith('video/')

    if (!isVideoMime && !allowedExts.includes(ext)) {
      throw new BadRequestException(`不支持的视频格式 (${file.mimetype})，请上传 MP4、MOV、WebM、AVI 等主流视频文件`)
    }

    // 大小校验 (默认 300MB)
    const maxSize = 300 * 1024 * 1024
    if (file.size > maxSize) {
      throw new BadRequestException('上传视频超出大小限制 (最大 300MB)')
    }

    // 生成按年月分组的唯一文件名
    const now = new Date()
    const yearMonth = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
    const randomHex = crypto.randomBytes(6).toString('hex')
    const key = `${subFolder}/${yearMonth}/${Date.now()}_${randomHex}${ext}`

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype.startsWith('video/') ? file.mimetype : 'video/mp4',
          ContentLength: file.size,
        }),
      )

      const url = `${this.publicBaseUrl}/${key}`
      return {
        url,
        key,
        size: file.size,
        mimetype: file.mimetype,
        originalName: file.originalname,
      }
    } catch (err: any) {
      throw new BadRequestException(`MinIO 视频文件上传失败: ${err.message}`)
    }
  }

  /**
   * 批量上传图片
   */
  async uploadImages(files: MulterFile[], subFolder = 'images'): Promise<UploadResult[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('未检测到任何上传文件')
    }
    const results = await Promise.all(files.map((file) => this.uploadImage(file, subFolder)))
    return results
  }
}
