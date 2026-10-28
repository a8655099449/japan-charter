import React, { useState, useRef } from 'react'
import { uploadApi } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import {
  Upload,
  X,
  Eye,
  Loader2,
  Image as ImageIcon,
  Plus,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ImageUploadProps {
  value?: string
  onChange: (url: string) => void
  folder?: string
  aspectRatio?: 'square' | 'video' | 'auto'
  placeholder?: string
  maxSizeMB?: number
  className?: string
}

export function ImageUpload({
  value,
  onChange,
  folder = 'images',
  aspectRatio = 'auto',
  placeholder = '点击或拖拽图片至此处上传',
  maxSizeMB = 10,
  className = '',
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    setError(null)
    if (!file.type.startsWith('image/')) {
      setError('仅支持上传图片格式文件 (JPG, PNG, WEBP, GIF, SVG)')
      return
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`图片大小不能超过 ${maxSizeMB}MB`)
      return
    }

    setUploading(true)
    try {
      const res = await uploadApi.uploadImage(file, folder)
      onChange(res.url)
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || '上传失败，请稍后重试')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const getAspectClass = () => {
    switch (aspectRatio) {
      case 'square':
        return 'aspect-square max-w-[140px]'
      case 'video':
        return 'aspect-video w-full max-w-[360px]'
      default:
        return 'h-36 w-full max-w-[280px]'
    }
  }

  return (
    <div className={`space-y-1.5 ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0])
            e.target.value = ''
          }
        }}
      />

      {value ? (
        <div
          className={`group relative overflow-hidden rounded-lg border bg-muted/20 shadow-sm ${getAspectClass()}`}
        >
          <img
            src={value}
            alt="Uploaded Preview"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {/* 悬浮操作浮层 */}
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover:opacity-100">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => setPreviewOpen(true)}
              title="查看大图"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => fileInputRef.current?.click()}
              title="替换图片"
            >
              <Upload className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() => onChange('')}
              title="删除图片"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30'
          } ${getAspectClass()}`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span className="text-xs font-medium">正在上传至 MinIO...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
              <div className="rounded-full bg-muted p-2.5">
                <ImageIcon className="h-5 w-5 text-foreground/70" />
              </div>
              <p className="text-xs font-semibold text-foreground/80">{placeholder}</p>
              <p className="text-[11px] text-muted-foreground">
                支持 JPG, PNG, WEBP (最大 {maxSizeMB}MB)
              </p>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}

      {/* 大图预览弹窗 */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl p-2">
          <DialogHeader className="sr-only">
            <DialogTitle>图片全屏预览</DialogTitle>
          </DialogHeader>
          <img src={value} alt="Preview Large" className="w-full rounded object-contain max-h-[75vh]" />
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface MultiImageUploadProps {
  value?: string[]
  onChange: (urls: string[]) => void
  folder?: string
  maxCount?: number
  maxSizeMB?: number
}

export function MultiImageUpload({
  value = [],
  onChange,
  folder = 'routes',
  maxCount = 8,
  maxSizeMB = 10,
}: MultiImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = async (files: FileList | File[]) => {
    setError(null)
    const fileArray = Array.from(files)

    if (value.length + fileArray.length > maxCount) {
      setError(`最多仅允许上传 ${maxCount} 张相册图片`)
      return
    }

    const tooLarge = fileArray.find((f) => f.size > maxSizeMB * 1024 * 1024)
    if (tooLarge) {
      setError(`存在图片超过 ${maxSizeMB}MB 限制: ${tooLarge.name}`)
      return
    }

    setUploading(true)
    try {
      const uploadPromises = fileArray.map((file) => uploadApi.uploadImage(file, folder))
      const results = await Promise.all(uploadPromises)
      const newUrls = results.map((r) => r.url)
      onChange([...value, ...newUrls])
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || '部分图片上传失败')
    } finally {
      setUploading(false)
    }
  }

  const handleRemove = (index: number) => {
    const next = [...value]
    next.splice(index, 1)
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFiles(e.target.files)
            e.target.value = ''
          }
        }}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {value.map((url, idx) => (
          <div
            key={idx}
            className="group relative aspect-video overflow-hidden rounded-md border bg-muted/20 shadow-xs"
          >
            <img src={url} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white opacity-0 transition-opacity hover:bg-destructive group-hover:opacity-100"
              title="移除该图"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {value.length < maxCount && (
          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            className="flex aspect-video cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-muted-foreground/25 text-muted-foreground transition-colors hover:border-primary/50 hover:bg-muted/30"
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            ) : (
              <div className="flex flex-col items-center gap-1">
                <Plus className="h-5 w-5" />
                <span className="text-[11px] font-medium">添加图片 ({value.length}/{maxCount})</span>
              </div>
            )}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
