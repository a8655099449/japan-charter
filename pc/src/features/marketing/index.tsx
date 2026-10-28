import { useState, useEffect } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'
import { marketingApi } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Megaphone,
  ShieldCheck,
  UserCheck,
  Compass,
  Plus,
  Trash2,
  Edit,
  Save,
  Star,
  Video,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { ImageUpload } from '@/components/common/image-uploader'
import { VideoUpload } from '@/components/common/video-uploader'

export function MarketingManagement() {
  const [activeTab, setActiveTab] = useState('brand')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // 1. 品牌与管家配置状态
  const [config, setConfig] = useState<any>({
    brandTitle: '',
    brandSub: '',
    qualificationTag: '',
    conciergeName: '',
    conciergeWechat: '',
    conciergePhone: '',
    conciergeQrCode: '',
    conciergeHours: '',
    videoTitle: '',
    videoSub: '',
    videoCover: '',
    videoUrl: '',
    videoDuration: '',
    popupNoticeTitle: '',
    popupNoticeContent: '',
  })

  // 2. 分类标签状态
  const [categories, setCategories] = useState<any[]>([])
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<any>(null)
  const [categoryForm, setCategoryForm] = useState({ name: '', code: '', sortOrder: 1, isEnabled: true })

  // 3. 司导状态
  const [drivers, setDrivers] = useState<any[]>([])
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false)
  const [editingDriver, setEditingDriver] = useState<any>(null)
  const [driverForm, setDriverForm] = useState<any>({
    name: '',
    title: '',
    avatar: '',
    drivingYears: 5,
    rating: 5.0,
    orderCount: 100,
    languages: '中日双语',
    specialtyTags: '东京商务, 银座买手',
    videoUrl: '',
    videoDuration: '00:45',
    isFeatured: true,
    canDesignate: true,
    sortOrder: 1,
  })

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 3000)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [cfg, cats, drvs] = await Promise.all([
        marketingApi.getConfig(),
        marketingApi.getCategories(),
        marketingApi.getDrivers(),
      ])
      if (cfg) setConfig(cfg)
      if (cats) setCategories(cats)
      if (drvs) setDrivers(drvs)
    } catch (err: any) {
      notify('获取营销配置数据失败: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 保存全局配置 (品牌/宣传片)
  const handleSaveConfig = async () => {
    setLoading(true)
    try {
      await marketingApi.updateConfig(config)
      notify('营销配置保存成功！')
    } catch (err: any) {
      notify('保存失败: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  // 分类标签操作
  const handleOpenCategoryModal = (cat?: any) => {
    if (cat) {
      setEditingCategory(cat)
      setCategoryForm({
        name: cat.name,
        code: cat.code,
        sortOrder: cat.sortOrder,
        isEnabled: cat.isEnabled,
      })
    } else {
      setEditingCategory(null)
      setCategoryForm({
        name: '',
        code: '',
        sortOrder: categories.length + 1,
        isEnabled: true,
      })
    }
    setIsCategoryModalOpen(true)
  }

  const handleSaveCategory = async () => {
    if (!categoryForm.name || !categoryForm.code) {
      notify('分类名称与编码为必填项', 'error')
      return
    }
    try {
      if (editingCategory) {
        await marketingApi.updateCategory(editingCategory.id, categoryForm)
        notify('目的地分类更新成功！')
      } else {
        await marketingApi.createCategory(categoryForm)
        notify('新增目的地分类成功！')
      }
      setIsCategoryModalOpen(false)
      const cats = await marketingApi.getCategories()
      setCategories(cats)
    } catch (err: any) {
      notify('操作失败: ' + err.message, 'error')
    }
  }

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('确定要删除该分类标签吗？')) return
    try {
      await marketingApi.deleteCategory(id)
      notify('分类删除成功')
      setCategories(categories.filter((c) => c.id !== id))
    } catch (err: any) {
      notify('删除失败: ' + err.message, 'error')
    }
  }

  // 司导操作
  const handleOpenDriverModal = (drv?: any) => {
    if (drv) {
      setEditingDriver(drv)
      setDriverForm({
        name: drv.name,
        title: drv.title || '',
        avatar: drv.avatar,
        drivingYears: drv.drivingYears,
        rating: drv.rating,
        orderCount: drv.orderCount,
        languages: Array.isArray(drv.languages) ? drv.languages.join(', ') : drv.languages,
        specialtyTags: Array.isArray(drv.specialtyTags) ? drv.specialtyTags.join(', ') : drv.specialtyTags,
        videoUrl: drv.videoUrl || '',
        videoDuration: drv.videoDuration || '00:45',
        isFeatured: drv.isFeatured,
        canDesignate: drv.canDesignate,
        sortOrder: drv.sortOrder,
      })
    } else {
      setEditingDriver(null)
      setDriverForm({
        name: '',
        title: '',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
        drivingYears: 5,
        rating: 5.0,
        orderCount: 150,
        languages: '中日双语',
        specialtyTags: '富士山风景线, 商务接送',
        videoUrl: '',
        videoDuration: '00:45',
        isFeatured: true,
        canDesignate: true,
        sortOrder: drivers.length + 1,
      })
    }
    setIsDriverModalOpen(true)
  }

  const handleSaveDriver = async () => {
    if (!driverForm.name || !driverForm.avatar) {
      notify('司导姓名与头像链接为必填项', 'error')
      return
    }

    const payload = {
      ...driverForm,
      drivingYears: Number(driverForm.drivingYears),
      rating: Number(driverForm.rating),
      orderCount: Number(driverForm.orderCount),
      sortOrder: Number(driverForm.sortOrder),
      languages: driverForm.languages.split(',').map((s: string) => s.trim()).filter(Boolean),
      specialtyTags: driverForm.specialtyTags.split(',').map((s: string) => s.trim()).filter(Boolean),
    }

    try {
      if (editingDriver) {
        await marketingApi.updateDriver(editingDriver.id, payload)
        notify('金牌司导信息更新成功！')
      } else {
        await marketingApi.createDriver(payload)
        notify('新增金牌司导成功！')
      }
      setIsDriverModalOpen(false)
      const drvs = await marketingApi.getDrivers()
      setDrivers(drvs)
    } catch (err: any) {
      notify('保存失败: ' + err.message, 'error')
    }
  }

  const handleDeleteDriver = async (id: string) => {
    if (!confirm('确定要从风采库中删除该司导吗？')) return
    try {
      await marketingApi.deleteDriver(id)
      notify('司导删除成功')
      setDrivers(drivers.filter((d) => d.id !== id))
    } catch (err: any) {
      notify('删除失败: ' + err.message, 'error')
    }
  }

  const handleToggleDriverFeatured = async (id: string) => {
    try {
      const updated = await marketingApi.toggleDriverFeatured(id)
      setDrivers(drivers.map((d) => (d.id === id ? { ...d, isFeatured: updated.isFeatured } : d)))
      notify(updated.isFeatured ? '已设为首页推荐' : '已取消首页推荐')
    } catch (err: any) {
      notify('切换失败: ' + err.message, 'error')
    }
  }

  return (
    <>
      <Header fixed>
        <div className="flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-bold">营销配置中心</h1>
          <Badge variant="outline" className="ml-2 font-mono text-xs">
            MARKETING CMS
          </Badge>
        </div>
        <div className="ml-auto flex items-center space-x-3">
          {(activeTab === 'brand' || activeTab === 'media') && (
            <Button onClick={handleSaveConfig} disabled={loading} size="sm" className="gap-2">
              <Save className="h-4 w-4" />
              保存配置
            </Button>
          )}
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className="overflow-y-auto pb-16">
        {message && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-lg p-3 text-sm ${
              message.type === 'success'
                ? 'bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30'
                : 'bg-destructive/15 text-destructive border border-destructive/30'
            }`}
          >
            {message.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {message.text}
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
              <TabsTrigger value="brand" className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                品牌与管家
              </TabsTrigger>
              <TabsTrigger value="media" className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                官方宣传大片
              </TabsTrigger>
              <TabsTrigger value="drivers" className="flex items-center gap-2">
                <UserCheck className="h-4 w-4" />
                金牌司导风采
              </TabsTrigger>
              <TabsTrigger value="categories" className="flex items-center gap-2">
                <Compass className="h-4 w-4" />
                目的地分类
              </TabsTrigger>
            </TabsList>

            {(activeTab === 'brand' || activeTab === 'media') && (
              <Button onClick={handleSaveConfig} disabled={loading} className="hidden sm:flex gap-2 shrink-0">
                <Save className="h-4 w-4" />
                保存营销配置
              </Button>
            )}
          </div>

          {/* ================= Tab 1: 品牌与管家设置 ================= */}
          <TabsContent value="brand">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">车队品牌与官方背书设置</CardTitle>
                  <CardDescription>
                    配置小程序/移动端顶部的品牌中英文名称、日本国交省资质认证标语及专属在日旅行管家联系方式。
                  </CardDescription>
                </div>
                <Button onClick={handleSaveConfig} disabled={loading} size="sm" className="gap-2 shrink-0">
                  <Save className="h-4 w-4" />
                  保存品牌配置
                </Button>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">品牌主标题 (中文)</label>
                    <Input
                      value={config.brandTitle || ''}
                      onChange={(e) => setConfig({ ...config, brandTitle: e.target.value })}
                      placeholder="創専 · 私享专车"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">品牌副标题 / 英文</label>
                    <Input
                      value={config.brandSub || ''}
                      onChange={(e) => setConfig({ ...config, brandSub: e.target.value })}
                      placeholder="TOKYO & KYOTO PRIVATE FLEET"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">官方正规营运资质背书标语</label>
                  <Input
                    value={config.qualificationTag || ''}
                    onChange={(e) => setConfig({ ...config, qualificationTag: e.target.value })}
                    placeholder="日本正规国交省绿牌营运车队 · 全车配备法定高额商业险"
                  />
                </div>

                <div className="border-t pt-4">
                  <h3 className="mb-3 text-sm font-semibold">专属在线管家配置</h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">管家显示名称</label>
                      <Input
                        value={config.conciergeName || ''}
                        onChange={(e) => setConfig({ ...config, conciergeName: e.target.value })}
                        placeholder="专属在日旅行管家"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">管家微信号</label>
                      <Input
                        value={config.conciergeWechat || ''}
                        onChange={(e) => setConfig({ ...config, conciergeWechat: e.target.value })}
                        placeholder="japan_vip_charter"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">应急联系电话</label>
                      <Input
                        value={config.conciergePhone || ''}
                        onChange={(e) => setConfig({ ...config, conciergePhone: e.target.value })}
                        placeholder="+81 80-8888-6666"
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">服务响应时间说明</label>
                      <Input
                        value={config.conciergeHours || ''}
                        onChange={(e) => setConfig({ ...config, conciergeHours: e.target.value })}
                        placeholder="全天候 24小时专属管家响应"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground">专属管家微信客服二维码</label>
                      <ImageUpload
                        value={config.conciergeQrCode || ''}
                        onChange={(url) => setConfig({ ...config, conciergeQrCode: url })}
                        folder="concierge"
                        aspectRatio="square"
                        placeholder="点击或拖拽上传管家二维码"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end border-t pt-4">
                <Button onClick={handleSaveConfig} disabled={loading} className="gap-2">
                  <Save className="h-4 w-4" />
                  保存品牌与管家设置
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* ================= Tab 2: 官方宣传大片 ================= */}
          <TabsContent value="media">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">官方宣传大片与安全承诺管理</CardTitle>
                  <CardDescription>
                    配置移动端首页的宣传视频封面、高清视频直链以及点击弹出的资质与安全说明。
                  </CardDescription>
                </div>
                <Button onClick={handleSaveConfig} disabled={loading} size="sm" className="gap-2 shrink-0">
                  <Save className="h-4 w-4" />
                  保存大片配置
                </Button>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">视频主标题</label>
                    <Input
                      value={config.videoTitle || ''}
                      onChange={(e) => setConfig({ ...config, videoTitle: e.target.value })}
                      placeholder="【官方】正规绿牌营运车队实景视频"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">视频副标 / 亮点</label>
                    <Input
                      value={config.videoSub || ''}
                      onChange={(e) => setConfig({ ...config, videoSub: e.target.value })}
                      placeholder="丰田埃尔法 / 海狮 VIP 商务车实拍 · 拒绝非法白牌"
                    />
                  </div>
                </div>

                <div className="space-y-3 rounded-lg border p-4 bg-muted/20">
                  <VideoUpload
                    value={config.videoUrl || ''}
                    onChange={(url) => setConfig({ ...config, videoUrl: url })}
                    folder="video"
                    placeholder="点击或拖拽上传车队官方宣传大片视频 (MP4 / MOV / WebM，最大 300MB)"
                    onDurationDetected={(duration) => {
                      if (!config.videoDuration || config.videoDuration === '00:00' || config.videoDuration === '01:28') {
                        setConfig((prev: any) => ({ ...prev, videoDuration: duration }))
                      }
                    }}
                  />
                  <div className="flex items-center gap-3 pt-1">
                    <label className="text-xs font-semibold text-muted-foreground shrink-0">视频时长标注：</label>
                    <Input
                      value={config.videoDuration || ''}
                      onChange={(e) => setConfig({ ...config, videoDuration: e.target.value })}
                      placeholder="01:28"
                      className="max-w-[130px] text-xs h-8"
                    />
                    <span className="text-[11px] text-muted-foreground">
                      (上传视频后会自动侦测并填入时长，亦可手动修改)
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground">宣传片封面大图 (16:9)</label>
                  <ImageUpload
                    value={config.videoCover || ''}
                    onChange={(url) => setConfig({ ...config, videoCover: url })}
                    folder="video"
                    aspectRatio="video"
                    placeholder="点击或拖拽上传宣传片大屏封面"
                  />
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-semibold">弹窗资质与服务保障说明 (富文本/文案)</h3>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">弹窗标题</label>
                    <Input
                      value={config.popupNoticeTitle || ''}
                      onChange={(e) => setConfig({ ...config, popupNoticeTitle: e.target.value })}
                      placeholder="日本国交省许可绿牌车队 · 品质保证"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground">弹窗核心保障文案</label>
                    <Textarea
                      rows={4}
                      value={config.popupNoticeContent || ''}
                      onChange={(e) => setConfig({ ...config, popupNoticeContent: e.target.value })}
                      placeholder="我们全车队均持有日本国土交通省正式核发的绿牌旅客运输营运资质..."
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end border-t pt-4">
                <Button onClick={handleSaveConfig} disabled={loading} className="gap-2">
                  <Save className="h-4 w-4" />
                  保存宣传大片配置
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* ================= Tab 3: 金牌司导风采库 ================= */}
          <TabsContent value="drivers">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">金牌在日司导人才库</CardTitle>
                  <CardDescription>
                    管理司导形象、在日驾龄、评分、专长标签以及是否在移动端首页横向滑动推荐。
                  </CardDescription>
                </div>
                <Button onClick={() => handleOpenDriverModal()} size="sm" className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  添加金牌司导
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {drivers.map((drv) => (
                    <div
                      key={drv.id}
                      className="relative flex flex-col justify-between rounded-xl border bg-card p-4 shadow-sm"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <img
                            src={drv.avatar}
                            alt={drv.name}
                            className="h-14 w-14 rounded-full object-cover border-2 border-primary/20"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-base">{drv.name}</span>
                              <div className="flex items-center text-xs font-semibold text-amber-600 dark:text-amber-400">
                                <Star className="h-3.5 w-3.5 fill-current mr-0.5" />
                                {drv.rating}
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              在日驾龄 {drv.drivingYears} 年 · {drv.orderCount} 单
                            </p>
                          </div>
                        </div>

                        <p className="mt-3 text-xs font-medium text-foreground/80 line-clamp-1">{drv.title}</p>

                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {drv.languages?.map((lang: string, i: number) => (
                            <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">
                              {lang}
                            </Badge>
                          ))}
                          {drv.specialtyTags?.map((tag: string, i: number) => (
                            <Badge key={i} variant="outline" className="text-[10px] px-1.5 py-0">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t pt-3">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={drv.isFeatured}
                            onCheckedChange={() => handleToggleDriverFeatured(drv.id)}
                            id={`feat-${drv.id}`}
                          />
                          <label htmlFor={`feat-${drv.id}`} className="text-xs cursor-pointer text-muted-foreground">
                            {drv.isFeatured ? '首页推荐' : '普通在库'}
                          </label>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleOpenDriverModal(drv)}
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => handleDeleteDriver(drv.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ================= Tab 4: 目的地分类标签 ================= */}
          <TabsContent value="categories">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">目的地导航分类管理</CardTitle>
                  <CardDescription>
                    配置移动端首页的城市快捷分类按钮，如“富士山·箱根”、“关西·京都奈良”等。
                  </CardDescription>
                </div>
                <Button onClick={() => handleOpenCategoryModal()} size="sm" className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  新增分类标签
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[120px]">排序权重</TableHead>
                      <TableHead>分类名称</TableHead>
                      <TableHead>分类代码</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((cat) => (
                      <TableRow key={cat.id}>
                        <TableCell className="font-mono">{cat.sortOrder}</TableCell>
                        <TableCell className="font-medium">{cat.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">
                            {cat.code}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {cat.isEnabled ? (
                            <Badge variant="default" className="bg-green-600">
                              启用中
                            </Badge>
                          ) : (
                            <Badge variant="secondary">已隐藏</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenCategoryModal(cat)}
                          >
                            编辑
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive"
                            onClick={() => handleDeleteCategory(cat.id)}
                          >
                            删除
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 目的地分类弹窗 */}
        <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCategory ? '编辑目的地分类' : '新增目的地分类'}</DialogTitle>
              <DialogDescription>设置分类名称与唯一识别编码。</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <label className="text-xs font-semibold">分类名称</label>
                <Input
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  placeholder="如：北海道周游"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold">分类编码 (英文/拼音)</label>
                <Input
                  value={categoryForm.code}
                  onChange={(e) => setCategoryForm({ ...categoryForm, code: e.target.value })}
                  placeholder="如：hokkaido"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">排序权重 (越小越靠前)</label>
                  <Input
                    type="number"
                    value={categoryForm.sortOrder}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, sortOrder: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="flex items-center justify-between pt-6">
                  <label className="text-xs font-semibold">是否启用该分类</label>
                  <Switch
                    checked={categoryForm.isEnabled}
                    onCheckedChange={(val) => setCategoryForm({ ...categoryForm, isEnabled: val })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCategoryModalOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveCategory}>确定保存</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 金牌司导弹窗 */}
        <Dialog open={isDriverModalOpen} onOpenChange={setIsDriverModalOpen}>
          <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingDriver ? '编辑金牌司导' : '新增金牌司导'}</DialogTitle>
              <DialogDescription>配置在日司导的形象照、从业资质、评分及带车视频。</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">司导姓名/称呼</label>
                  <Input
                    value={driverForm.name}
                    onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                    placeholder="如：田中 师傅"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold">职级头衔</label>
                  <Input
                    value={driverForm.title}
                    onChange={(e) => setDriverForm({ ...driverForm, title: e.target.value })}
                    placeholder="在日10年 · 资深商务接待"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold">司导形象照片 (1:1 方形)</label>
                <ImageUpload
                  value={driverForm.avatar || ''}
                  onChange={(url) => setDriverForm({ ...driverForm, avatar: url })}
                  folder="drivers"
                  aspectRatio="square"
                  placeholder="点击或拖拽上传司导形象照"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">在日驾龄 (年)</label>
                  <Input
                    type="number"
                    value={driverForm.drivingYears}
                    onChange={(e) => setDriverForm({ ...driverForm, drivingYears: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold">评分 (最高5.0)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={driverForm.rating}
                    onChange={(e) => setDriverForm({ ...driverForm, rating: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold">累计接单数</label>
                  <Input
                    type="number"
                    value={driverForm.orderCount}
                    onChange={(e) => setDriverForm({ ...driverForm, orderCount: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold">精通语言 (以逗号分隔)</label>
                <Input
                  value={driverForm.languages}
                  onChange={(e) => setDriverForm({ ...driverForm, languages: e.target.value })}
                  placeholder="中日双语, 流利英语"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold">擅长路线与特色标签 (以逗号分隔)</label>
                <Input
                  value={driverForm.specialtyTags}
                  onChange={(e) => setDriverForm({ ...driverForm, specialtyTags: e.target.value })}
                  placeholder="银座买手, 新仓山机位, 亲子关怀"
                />
              </div>

              <div className="space-y-3 rounded-lg border p-3 bg-muted/20">
                <VideoUpload
                  value={driverForm.videoUrl || ''}
                  onChange={(url) => setDriverForm({ ...driverForm, videoUrl: url })}
                  folder="drivers"
                  placeholder="点击或拖拽上传司导实景短视频 (MP4 / MOV)"
                  onDurationDetected={(duration) => {
                    setDriverForm((prev: any) => ({ ...prev, videoDuration: duration }))
                  }}
                />
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold shrink-0">视频时长：</label>
                  <Input
                    value={driverForm.videoDuration}
                    onChange={(e) => setDriverForm({ ...driverForm, videoDuration: e.target.value })}
                    placeholder="00:45"
                    className="max-w-[100px] text-xs h-8"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={driverForm.isFeatured}
                    onCheckedChange={(val) => setDriverForm({ ...driverForm, isFeatured: val })}
                    id="drv-feat"
                  />
                  <label htmlFor="drv-feat" className="text-xs font-semibold cursor-pointer">
                    设为首页推荐司导
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={driverForm.canDesignate}
                    onCheckedChange={(val) => setDriverForm({ ...driverForm, canDesignate: val })}
                    id="drv-desig"
                  />
                  <label htmlFor="drv-desig" className="text-xs font-semibold cursor-pointer">
                    允许客户指定预约
                  </label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDriverModalOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveDriver}>保存司导</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
