import { useState, useRef } from 'react'
import { uploadApi } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Video,
  UploadCloud,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Loader2,
  Film,
} from 'lucide-react'

interface VideoUploadProps {
  value?: string
  onChange: (url: string, duration?: string) => void
  folder?: string
  placeholder?: string
  onDurationDetected?: (duration: string) => void
}

export function VideoUpload({
  value,
  onChange,
  folder = 'video',
  placeholder = '点击或拖拽上传宣传视频 (最大 300MB)',
  onDurationDetected,
}: VideoUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)
  const [mode, setMode] = useState<'upload' | 'url'>('upload')
  const [inputUrl, setInputUrl] = useState(value || '')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const formatSeconds = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = Math.floor(secs % 60)
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // 格式与大小验证
    const ext = file.name.split('.').pop()?.toLowerCase() || ''
    const allowed = ['mp4', 'mov', 'webm', 'avi', 'm4v', 'mkv', '3gp']
    if (!file.type.startsWith('video/') && !allowed.includes(ext)) {
      alert('请上传有效的视频格式文件 (MP4 / MOV / WebM 等)')
      return
    }

    if (file.size > 300 * 1024 * 1024) {
      alert('视频大小超出限制，单文件请勿超过 300MB')
      return
    }

    setUploading(true)
    setProgress(0)

    try {
      const res = await uploadApi.uploadVideo(file, folder, (p) => {
        setProgress(p)
      })

      if (res && res.url) {
        onChange(res.url)
        setInputUrl(res.url)
      }
    } catch (err: any) {
      alert('上传视频失败: ' + (err.response?.data?.message || err.message))
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleVideoMetadata = () => {
    if (videoRef.current && videoRef.current.duration) {
      const formatted = formatSeconds(videoRef.current.duration)
      if (onDurationDetected) {
        onDurationDetected(formatted)
      }
    }
  }

  const handleCopy = () => {
    if (!value) return
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleApplyUrl = () => {
    onChange(inputUrl.trim())
  }

  return (
    <div className="space-y-3">
      {/* 模式切换 (文件直接上传 / 手动URL直链) */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">视频资源配置</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`cursor-pointer px-2 py-0.5 rounded transition ${
              mode === 'upload' ? 'bg-primary text-primary-foreground font-semibold' : 'hover:text-foreground'
            }`}
          >
            本地视频上传
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`cursor-pointer px-2 py-0.5 rounded transition ${
              mode === 'url' ? 'bg-primary text-primary-foreground font-semibold' : 'hover:text-foreground'
            }`}
          >
            输入外部直链
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/webm,video/x-msvideo,.mp4,.mov,.webm,.avi"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* 状态 1: 已有视频 (展示视频播放器与管理工具) */}
      {value ? (
        <div className="relative rounded-lg border bg-black/5 dark:bg-black/30 p-3 space-y-3">
          <div className="relative overflow-hidden rounded-md bg-black">
            <video
              ref={videoRef}
              src={value}
              controls
              onLoadedMetadata={handleVideoMetadata}
              className="h-56 w-full object-contain"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 overflow-hidden text-xs text-muted-foreground">
              <Film className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate max-w-sm font-mono" title={value}>
                {value}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1 text-xs"
                onClick={handleCopy}
              >
                {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? '已复制' : '复制直链'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1 text-xs"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                更换视频
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1 text-xs"
                onClick={() => window.open(value, '_blank')}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                新标签预览
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => {
                  onChange('')
                  setInputUrl('')
                }}
                disabled={uploading}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ) : mode === 'upload' ? (
        /* 状态 2: 上传模式 (拖拽与点击选择) */
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition hover:border-primary/60 hover:bg-muted/40 ${
            uploading ? 'pointer-events-none opacity-80' : ''
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <div className="w-64 space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>视频文件上传至 MinIO...</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">请勿关闭或刷新页面</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="rounded-full bg-primary/10 p-3 text-primary">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-xs font-semibold">{placeholder}</p>
              <p className="text-[11px] text-muted-foreground">
                支持 MP4 / MOV / WebM 格式视频，单文件最大支持 300MB
              </p>
              <Button type="button" variant="secondary" size="sm" className="mt-2 h-8 gap-1.5 text-xs">
                <Video className="h-3.5 w-3.5" />
                选择本地视频
              </Button>
            </div>
          )}
        </div>
      ) : (
        /* 状态 3: 手动输入外部直链模式 */
        <div className="flex gap-2">
          <Input
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="请输入视频播放直链，如 https://.../video.mp4"
            className="flex-1 text-xs"
          />
          <Button type="button" size="sm" onClick={handleApplyUrl} className="shrink-0 text-xs">
            确认使用此链接
          </Button>
        </div>
      )}
    </div>
  )
}
