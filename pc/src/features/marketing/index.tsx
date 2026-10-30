import { useState, useEffect } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'
import { marketingApi, walletApi } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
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
  Coins,
  Percent,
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

    // 储值档位管理状态
  const [tiers, setTiers] = useState<any[]>([])
  
  // 5. 充值折扣阶梯状态
  const [discountTiers, setDiscountTiers] = useState<any[]>([])
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false)
  const [editingDiscountTier, setEditingDiscountTier] = useState<any>(null)
  const [discountForm, setDiscountForm] = useState<any>({
    name: '',
    minRechargeAmount: 1000,
    discount: 0.95,
    badge: '9.5折',
    description: '',
    sortOrder: 1,
    isEnabled: true,
  })

  const loadDiscountTiers = async () => {
    try {
      const res = await walletApi.getAdminDiscountTiers()
      if (Array.isArray(res)) {
        setDiscountTiers(res)
      }
    } catch (err) {
      console.error('加载充值折扣档位失败:', err)
    }
  }

  const handleAddDiscountTier = () => {
    setEditingDiscountTier(null)
    setDiscountForm({
      name: '',
      minRechargeAmount: 1000,
      discount: 0.95,
      badge: '9.5折',
      description: '',
      sortOrder: (discountTiers.length || 0) + 1,
      isEnabled: true,
    })
    setIsDiscountModalOpen(true)
  }

  const handleEditDiscountTier = (tier: any) => {
    setEditingDiscountTier(tier)
    setDiscountForm({
      name: tier.name || '',
      minRechargeAmount: tier.minRechargeAmount || 0,
      discount: tier.discount || 1.0,
      badge: tier.badge || '',
      description: tier.description || '',
      sortOrder: tier.sortOrder || 1,
      isEnabled: tier.isEnabled !== false,
    })
    setIsDiscountModalOpen(true)
  }

  const handleSaveDiscountTier = async () => {
    if (!discountForm.name.trim()) {
      setMessage({ type: 'error', text: '请输入折扣档位名称' })
      return
    }
    const minAmount = parseFloat(discountForm.minRechargeAmount)
    if (isNaN(minAmount) || minAmount < 0) {
      setMessage({ type: 'error', text: '请输入有效的充值达标门槛金额' })
      return
    }
    const disc = parseFloat(discountForm.discount)
    if (isNaN(disc) || disc <= 0 || disc > 1) {
      setMessage({ type: 'error', text: '折扣率必须在 0.01 到 1.0 之间（如 0.88 为 8.8折）' })
      return
    }

    try {
      setLoading(true)
      const payload = {
        name: discountForm.name.trim(),
        minRechargeAmount: minAmount,
        discount: disc,
        badge: discountForm.badge.trim() || `${(disc * 10).toFixed(1)}折`,
        description: discountForm.description.trim(),
        sortOrder: parseInt(discountForm.sortOrder) || 1,
        isEnabled: discountForm.isEnabled,
      }

      if (editingDiscountTier) {
        await walletApi.updateDiscountTier(editingDiscountTier.id, payload)
        setMessage({ type: 'success', text: '折扣档位更新成功！' })
      } else {
        await walletApi.createDiscountTier(payload)
        setMessage({ type: 'success', text: '折扣档位创建成功！' })
      }

      setIsDiscountModalOpen(false)
      loadDiscountTiers()
    } catch (err: any) {
      console.error('保存折扣档位失败:', err)
      setMessage({ type: 'error', text: err?.message || '保存折扣档位失败' })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteDiscountTier = async (id: string, name: string) => {
    if (!window.confirm(`确认删除「${name}」折扣档位吗？删除后用户充值将不再匹配此档位。`)) return
    try {
      setLoading(true)
      await walletApi.deleteDiscountTier(id)
      setMessage({ type: 'success', text: '折扣档位已删除！' })
      loadDiscountTiers()
    } catch (err: any) {
      console.error('删除折扣档位失败:', err)
      setMessage({ type: 'error', text: err?.message || '删除折扣档位失败' })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleDiscountTier = async (id: string) => {
    try {
      await walletApi.toggleDiscountTier(id)
      loadDiscountTiers()
    } catch (err: any) {
      console.error('切换折扣档位状态失败:', err)
    }
  }

  const [isTierModalOpen, setIsTierModalOpen] = useState(false)
  const [editingTier, setEditingTier] = useState<any | null>(null)
  const [tierForm, setTierForm] = useState({
    name: '',
    amount: 100,
    bonus: 0,
    tag: '',
    description: '',
    benefits: '',
    sortOrder: 1,
    isEnabled: true,
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const [cfg, cats, drvs, trs] = await Promise.all([
        marketingApi.getConfig(),
        marketingApi.getCategories(),
        marketingApi.getDrivers(),
        walletApi.getAdminTiers(),
      ])
      if (cfg) setConfig(cfg)
      if (cats) setCategories(cats)
      if (drvs) setDrivers(drvs)
      if (trs) setTiers(trs)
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

  // 档位管理操作
  const handleOpenTierModal = (tier?: any) => {
    if (tier) {
      setEditingTier(tier)
      setTierForm({
        name: tier.name,
        amount: tier.amount,
        bonus: tier.bonus,
        tag: tier.tag || '',
        description: tier.description || '',
        benefits: Array.isArray(tier.benefits) ? tier.benefits.join('\n') : tier.benefits || '',
        sortOrder: tier.sortOrder || 1,
        isEnabled: tier.isEnabled !== false,
      })
    } else {
      setEditingTier(null)
      setTierForm({
        name: '',
        amount: 500,
        bonus: 50,
        tag: '特惠',
        description: '限时储值礼遇',
        benefits: '全日包车专享 8.8 折特惠\n实充额度即刻到账可用',
        sortOrder: tiers.length + 1,
        isEnabled: true,
      })
    }
    setIsTierModalOpen(true)
  }

  const handleSaveTier = async () => {
    if (!tierForm.name) {
      notify('请输入档位名称', 'error')
      return
    }
    const amountNum = Number(tierForm.amount)
    if (isNaN(amountNum) || amountNum < 0.1) {
      notify('充值价格最低为 0.1 元', 'error')
      return
    }

    const payload = {
      ...tierForm,
      amount: amountNum,
      bonus: Number(tierForm.bonus) || 0,
      sortOrder: Number(tierForm.sortOrder) || 1,
      benefits: tierForm.benefits.split('\n').map((s: string) => s.trim()).filter(Boolean),
    }

    try {
      if (editingTier) {
        const updated = await walletApi.updateTier(editingTier.id, payload)
        setTiers(tiers.map((t) => (t.id === editingTier.id ? updated : t)))
        notify('储值档位更新成功！')
      } else {
        const created = await walletApi.createTier(payload)
        setTiers([...tiers, created])
        notify('新增储值档位成功！')
      }
      setIsTierModalOpen(false)
    } catch (err: any) {
      notify('保存档位失败: ' + err.message, 'error')
    }
  }

  const handleDeleteTier = async (id: string) => {
    if (!confirm('确定要删除该储值档位吗？')) return
    try {
      await walletApi.deleteTier(id)
      setTiers(tiers.filter((t) => t.id !== id))
      notify('储值档位已删除')
    } catch (err: any) {
      notify('删除失败: ' + err.message, 'error')
    }
  }

  const handleToggleTier = async (id: string) => {
    try {
      const updated = await walletApi.toggleTier(id)
      setTiers(tiers.map((t) => (t.id === id ? updated : t)))
      notify(updated.isEnabled !== false ? '档位已启用' : '档位已停用')
    } catch (err: any) {
      notify('切换状态失败: ' + err.message, 'error')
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
            <TabsList className="grid w-full grid-cols-6 lg:w-[920px]">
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
              <TabsTrigger value="tiers" className="flex items-center gap-2">
                <Coins className="h-4 w-4" />
                会员储值档位
              </TabsTrigger>
              <TabsTrigger value="discounts" className="flex items-center gap-2">
                <Percent className="h-4 w-4" />
                充值折扣管理
              </TabsTrigger>
            </TabsList>

            {(activeTab === 'brand' || activeTab === 'media') && (
              <Button onClick={handleSaveConfig} disabled={loading} size="sm" className="flex gap-2 shrink-0">
                <Save className="h-4 w-4" />
                保存营销配置
              </Button>
            )}
          </div>

          {/* ================= Tab 1: 品牌与管家设置 ================= */}
          <TabsContent value="brand">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle className="text-base font-semibold">车队品牌与官方背书设置</CardTitle>
                  <CardDescription>
                    配置小程序/移动端顶部的品牌中英文名称、日本国交省资质认证标语及专属在日旅行管家联系方式。
                  </CardDescription>
                </div>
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
            </Card>
          </TabsContent>

          {/* ================= Tab 2: 官方宣传大片 ================= */}
          <TabsContent value="media">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle className="text-base font-semibold">官方宣传大片与安全承诺管理</CardTitle>
                  <CardDescription>
                    配置移动端首页的宣传视频封面、高清视频直链以及点击弹出的资质与安全说明。
                  </CardDescription>
                </div>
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
          {/* ================= Tab 5: 会员储值尊享档位配置 ================= */}
          <TabsContent value="tiers">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <div>
                  <CardTitle className="text-base font-semibold">会员储值尊享档位管理</CardTitle>
                  <CardDescription>
                    管理小程序及移动端储值页面展示的价格档位、赠送礼遇金及专属权益列表。支持自定义设置与随时启用/停用。
                  </CardDescription>
                </div>
                <Button size="sm" onClick={() => handleOpenTierModal()} className="flex items-center gap-1.5">
                  <Plus className="h-4 w-4" />
                  添加储值档位
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {tiers.map((tier) => (
                    <div
                      key={tier.id}
                      className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all ${
                        tier.isEnabled !== false
                          ? 'bg-card border-border shadow-sm'
                          : 'bg-muted/30 border-dashed border-muted text-muted-foreground opacity-60'
                      }`}
                    >
                      {tier.tag && (
                        <div className="absolute -top-2.5 right-3 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          {tier.tag}
                        </div>
                      )}

                      <div className="space-y-3">
                        <div className="flex items-baseline justify-between">
                          <h4 className="font-bold text-base text-foreground">{tier.name}</h4>
                          <span className="text-xs text-muted-foreground">排序: {tier.sortOrder || 1}</span>
                        </div>

                        <div className="flex items-baseline gap-1 text-primary">
                          <span className="text-sm font-bold">¥</span>
                          <span className="text-2xl font-extrabold">{Number(tier.amount).toLocaleString()}</span>
                          {tier.bonus > 0 && (
                            <span className="ml-2 rounded bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                              赠送 ¥{Number(tier.bonus).toLocaleString()}
                            </span>
                          )}
                        </div>

                        <div className="rounded-lg bg-muted/50 p-2.5 text-xs text-muted-foreground">
                          <div className="flex justify-between font-semibold text-foreground pb-1 mb-1 border-b border-border/50">
                            <span>到账总可用额度</span>
                            <span className="text-primary font-bold">
                              ¥{Number(Number(tier.amount) + Number(tier.bonus || 0)).toLocaleString()}
                            </span>
                          </div>
                          {tier.benefits && tier.benefits.length > 0 && (
                            <ul className="space-y-1 mt-1 text-[11px]">
                              {tier.benefits.slice(0, 3).map((b: string, i: number) => (
                                <li key={i} className="flex items-center gap-1.5 truncate">
                                  <span className="text-primary">✔</span>
                                  <span className="truncate">{b}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t pt-3">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={tier.isEnabled !== false}
                            onCheckedChange={() => handleToggleTier(tier.id)}
                            id={`tier-en-${tier.id}`}
                          />
                          <label htmlFor={`tier-en-${tier.id}`} className="text-xs cursor-pointer text-muted-foreground">
                            {tier.isEnabled !== false ? '展示中' : '已隐藏'}
                          </label>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleOpenTierModal(tier)}
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => handleDeleteTier(tier.id)}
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

        
          {/* ================= Tab 6: 充值阶梯折扣管理 ================= */}
          <TabsContent value="discounts" className="space-y-4">
            <Card className="bg-slate-50/70 border border-slate-200/80">
              <CardContent className="p-4 flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5 font-bold text-sm">
                  %
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">会员充值阶梯动态折扣规则说明</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    会员全单专享折扣由用户历史真实充值总额动态计算；当用户登录或预约包车路线时，系统自动匹配其达标的最高档位折扣（例如累计充值满 10,000 元自动享受 8.8 折全单立减）。未达到任何门槛的用户按标准原价结算。
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">充值折扣阶梯列表</CardTitle>
                  <CardDescription className="text-xs">
                    设置会员历史累计充值门槛与对应的全单折扣比率
                  </CardDescription>
                </div>
                <Button onClick={handleAddDiscountTier} size="sm" className="flex items-center gap-1.5">
                  <Plus className="h-4 w-4" />
                  添加折扣档位
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">排序</TableHead>
                        <TableHead>档位名称</TableHead>
                        <TableHead>充值达标门槛 (元)</TableHead>
                        <TableHead>会员专享折扣</TableHead>
                        <TableHead>徽标标签</TableHead>
                        <TableHead>权益与规则说明</TableHead>
                        <TableHead className="w-24 text-center">状态</TableHead>
                        <TableHead className="w-28 text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {discountTiers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-muted-foreground text-xs">
                            暂未配置任何充值折扣档位，点击右上角「添加折扣档位」开始配置
                          </TableCell>
                        </TableRow>
                      ) : (
                        discountTiers.map((tier) => (
                          <TableRow key={tier.id}>
                            <TableCell className="font-mono text-xs">{tier.sortOrder || 1}</TableCell>
                            <TableCell className="font-semibold text-sm">{tier.name}</TableCell>
                            <TableCell className="font-mono text-sm font-bold text-foreground">
                              ¥{Number(tier.minRechargeAmount || 0).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold text-xs">
                                {(Number(tier.discount) * 10).toFixed(1)} 折
                                <span className="text-[10px] text-muted-foreground font-normal">
                                  ({Number(tier.discount)})
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {tier.badge ? (
                                <Badge variant="secondary" className="text-xs">
                                  {tier.badge}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-xs">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                              {tier.description || '累计充值达标享受专享折扣立减'}
                            </TableCell>
                            <TableCell className="text-center">
                              <Switch
                                checked={tier.isEnabled !== false}
                                onCheckedChange={() => handleToggleDiscountTier(tier.id)}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEditDiscountTier(tier)}
                                  className="h-7 w-7"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteDiscountTier(tier.id, tier.name)}
                                  className="h-7 w-7 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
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
        {/* ================= 储值档位 编辑/新增 弹窗 ================= */}
        <Dialog open={isTierModalOpen} onOpenChange={setIsTierModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingTier ? '编辑储值尊享档位' : '新增储值尊享档位'}</DialogTitle>
              <DialogDescription>
                设置档位售价（最低 0.1 元）、赠金比例及专属会员权益。
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">档位名称 *</label>
                <Input
                  value={tierForm.name}
                  onChange={(e) => setTierForm({ ...tierForm, name: e.target.value })}
                  placeholder="例如：5,000 元礼遇档"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">充值实付价格 (元) *</label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={tierForm.amount}
                    onChange={(e) => setTierForm({ ...tierForm, amount: parseFloat(e.target.value) || 0 })}
                    placeholder="最低 0.1 元"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">赠送礼遇金 (元)</label>
                  <Input
                    type="number"
                    min="0"
                    value={tierForm.bonus}
                    onChange={(e) => setTierForm({ ...tierForm, bonus: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">营销角标 (选填)</label>
                  <Input
                    value={tierForm.tag}
                    onChange={(e) => setTierForm({ ...tierForm, tag: e.target.value })}
                    placeholder="例如：热荐 · 赠8%"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">展示排序</label>
                  <Input
                    type="number"
                    value={tierForm.sortOrder}
                    onChange={(e) => setTierForm({ ...tierForm, sortOrder: parseInt(e.target.value) || 1 })}
                    placeholder="1"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">专享权益明细 (每行一条)</label>
                <Textarea
                  value={tierForm.benefits}
                  onChange={(e) => setTierForm({ ...tierForm, benefits: e.target.value })}
                  rows={4}
                  placeholder="全日包车专享 8.8 折特惠&#10;免费专属客服一对一响应&#10;成田/羽田机场尊贵举牌接送"
                />
              </div>

              <div className="flex items-center gap-2 pt-2 border-t">
                <Switch
                  checked={tierForm.isEnabled}
                  onCheckedChange={(val) => setTierForm({ ...tierForm, isEnabled: val })}
                  id="tier-form-enabled"
                />
                <label htmlFor="tier-form-enabled" className="text-xs font-semibold cursor-pointer">
                  在小程序与移动端首页展示该档位
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsTierModalOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveTier}>保存档位</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      
        {/* 编辑/新增折扣档位弹窗 */}
        <Dialog open={isDiscountModalOpen} onOpenChange={setIsDiscountModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingDiscountTier ? '编辑充值折扣档位' : '添加充值折扣档位'}</DialogTitle>
              <DialogDescription>
                配置会员历史累计充值门槛及达到后动态享受的全单专享折扣。
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">档位名称</label>
                <Input
                  value={discountForm.name}
                  onChange={(e) => setDiscountForm({ ...discountForm, name: e.target.value })}
                  placeholder="例如：尊享黑金卡档、尊享白银卡档"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">充值达标门槛 (元 CNY)</label>
                  <Input
                    type="number"
                    value={discountForm.minRechargeAmount}
                    onChange={(e) => setDiscountForm({ ...discountForm, minRechargeAmount: e.target.value })}
                    placeholder="例如：10000"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    折扣率 (0.01 ~ 1.0)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={discountForm.discount}
                    onChange={(e) => {
                      const d = parseFloat(e.target.value)
                      setDiscountForm({
                        ...discountForm,
                        discount: e.target.value,
                        badge: !isNaN(d) ? `${(d * 10).toFixed(1)}折` : discountForm.badge,
                      })
                    }}
                    placeholder="例如：0.88 (表示 8.8 折)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">徽标标签</label>
                  <Input
                    value={discountForm.badge}
                    onChange={(e) => setDiscountForm({ ...discountForm, badge: e.target.value })}
                    placeholder="例如：8.8折、9.5折"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">排序权重</label>
                  <Input
                    type="number"
                    value={discountForm.sortOrder}
                    onChange={(e) => setDiscountForm({ ...discountForm, sortOrder: parseInt(e.target.value) || 1 })}
                    placeholder="1"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">档位权益描述</label>
                <Input
                  value={discountForm.description}
                  onChange={(e) => setDiscountForm({ ...discountForm, description: e.target.value })}
                  placeholder="例如：累计充值满 10,000 元，享受全单 8.8 折黑金专属礼遇"
                />
              </div>

              <div className="flex items-center gap-2 pt-2 border-t">
                <Switch
                  checked={discountForm.isEnabled}
                  onCheckedChange={(val) => setDiscountForm({ ...discountForm, isEnabled: val })}
                  id="discount-form-enabled"
                />
                <label htmlFor="discount-form-enabled" className="text-xs font-semibold cursor-pointer">
                  立即启用该折扣梯度
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDiscountModalOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveDiscountTier}>保存配置</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </Main>
    </>
  )
}
