import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express'
import { ApiTags, ApiOperation, ApiConsumes, ApiQuery, ApiBody } from '@nestjs/swagger'
import { UploadService } from './upload.service.js'

@ApiTags('公共文件与图片上传')
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '上传单张图片至 MinIO' })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'folder', required: false, description: '存储子目录，如 marketing / drivers / routes' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  uploadSingleImage(
    @UploadedFile() file: any,
    @Query('folder') folder?: string,
  ) {
    return this.uploadService.uploadImage(file, folder || 'images')
  }

  @Post('video')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '上传视频文件至 MinIO (最大300MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'folder', required: false, description: '存储子目录，如 video / marketing' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 300 * 1024 * 1024 } }))
  uploadSingleVideo(
    @UploadedFile() file: any,
    @Query('folder') folder?: string,
  ) {
    return this.uploadService.uploadVideo(file, folder || 'videos')
  }

  @Post('images')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '批量上传多张图片至 MinIO (最多10张)' })
  @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'folder', required: false, description: '存储子目录' })
  @UseInterceptors(FilesInterceptor('files', 10))
  uploadMultipleImages(
    @UploadedFiles() files: any[],
    @Query('folder') folder?: string,
  ) {
    return this.uploadService.uploadImages(files, folder || 'images')
  }
}
