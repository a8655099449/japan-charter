import { useState, useEffect, useMemo } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'
import { productsApi, marketingApi } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { UnifiedTable, type UnifiedColumn } from '@/components/common'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Compass,
  Plus,
  Trash2,
  Edit,
  CheckCircle2,
  AlertCircle,
  Car,
  Tag,
  DollarSign,
  FileText,
} from 'lucide-react'
import { ImageUpload, MultiImageUpload } from '@/components/common/image-uploader'

export function ProductsManagement() {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // 搜索与过滤
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  // 新增/编辑弹窗状态
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [activeFormTab, setActiveFormTab] = useState('basic')

  // 空表单默认状态 (不预填任何虚拟假数据，系统统一人民币 CNY 结算)
  const emptyFormState = {
    title: '',
    subTitle: '',
    departureCity: '',
    destinationCity: '',
    categoryCodes: ['all'],
    serviceType: 'day_charter',
    coverImage: '',
    images: '',
    currency: 'CNY',
    originalPrice: '',
    isMemberDiscount: true,
    discountRate: '0.88',
    overtimeRate: '',
    extraKmRate: '',
    vehicleModels: '',
    maxPassengers: '',
    maxLuggages: '',
    amenities: '',
    highlights: '',
    priceIncluded: '',
    priceExcluded: '',
    cancelPolicy: '',
    status: 'active',
    sortOrder: 1,
    isHotRecommend: true,
  }

  // 表单状态
  const [form, setForm] = useState<any>(emptyFormState)

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 3000)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [prods, cats] = await Promise.all([
        productsApi.list({
          category: filterCategory === 'all' ? undefined : filterCategory,
          status: filterStatus === 'all' ? undefined : filterStatus,
          keyword: searchKeyword || undefined,
        }),
        marketingApi.getCategories(),
      ])
      setProducts(prods || [])
      setCategories(cats || [])
    } catch (err: any) {
      notify('获取商品数据失败: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [filterCategory, filterStatus])

  const handleOpenModal = (prod?: any) => {
    setActiveFormTab('basic')
    if (prod) {
      setEditingProduct(prod)
      setForm({
        ...prod,
        images: Array.isArray(prod.images) ? prod.images.join('\n') : prod.images,
        vehicleModels: Array.isArray(prod.vehicleModels) ? prod.vehicleModels.join(', ') : prod.vehicleModels,
        amenities: Array.isArray(prod.amenities) ? prod.amenities.join(', ') : prod.amenities,
        highlights: Array.isArray(prod.highlights) ? prod.highlights.join(', ') : prod.highlights,
        priceIncluded: Array.isArray(prod.priceIncluded) ? prod.priceIncluded.join(', ') : prod.priceIncluded,
        priceExcluded: Array.isArray(prod.priceExcluded) ? prod.priceExcluded.join(', ') : prod.priceExcluded,
      })
    } else {
      setEditingProduct(null)
      setForm({
        ...emptyFormState,
        sortOrder: products.length + 1,
      })
    }
    setIsModalOpen(true)
  }

  const handleSaveProduct = async () => {
    if (!form.title || !form.coverImage || !form.originalPrice) {
      notify('请完整填写线路标题、基准价格与封面图片', 'error')
      return
    }

    const payload = {
      ...form,
      originalPrice: Number(form.originalPrice),
      discountRate: Number(form.discountRate),
      overtimeRate: Number(form.overtimeRate),
      extraKmRate: Number(form.extraKmRate),
      maxPassengers: Number(form.maxPassengers),
      maxLuggages: Number(form.maxLuggages),
      sortOrder: Number(form.sortOrder),
      vehicleModels: form.vehicleModels.split(',').map((s: string) => s.trim()).filter(Boolean),
      amenities: form.amenities.split(',').map((s: string) => s.trim()).filter(Boolean),
      highlights: form.highlights.split(',').map((s: string) => s.trim()).filter(Boolean),
      priceIncluded: form.priceIncluded.split(',').map((s: string) => s.trim()).filter(Boolean),
      priceExcluded: form.priceExcluded.split(',').map((s: string) => s.trim()).filter(Boolean),
      images: form.images ? form.images.split('\n').map((s: string) => s.trim()).filter(Boolean) : [form.coverImage],
    }

    try {
      if (editingProduct) {
        await productsApi.update(editingProduct.id, payload)
        notify('商品线路更新成功！')
      } else {
        await productsApi.create(payload)
        notify('新增商品线路成功！')
      }
      setIsModalOpen(false)
      loadData()
    } catch (err: any) {
      notify('保存失败: ' + err.message, 'error')
    }
  }

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('确定要删除这条包车线路商品吗？')) return
    try {
      await productsApi.delete(id)
      notify('线路删除成功')
      setProducts(products.filter((p) => p.id !== id))
    } catch (err: any) {
      notify('删除失败: ' + err.message, 'error')
    }
  }

  const handleToggleStatus = async (id: string) => {
    try {
      const updated = await productsApi.toggleStatus(id)
      setProducts(products.map((p) => (p.id === id ? { ...p, status: updated.status } : p)))
      notify(updated.status === 'active' ? '线路已上架' : '线路已转为草稿下架')
    } catch (err: any) {
      notify('状态切换失败: ' + err.message, 'error')
    }
  }

  const handleToggleRecommend = async (id: string) => {
    try {
      const updated = await productsApi.toggleRecommend(id)
      setProducts(products.map((p) => (p.id === id ? { ...p, isHotRecommend: updated.isHotRecommend } : p)))
      notify(updated.isHotRecommend ? '已设为热选推荐' : '已取消热选推荐')
    } catch (err: any) {
      notify('推荐切换失败: ' + err.message, 'error')
    }
  }

  const filteredProducts = useMemo(() => {
    if (!searchKeyword.trim()) return products
    const kw = searchKeyword.trim().toLowerCase()
    return products.filter((p) => {
      const title = (p.title || '').toLowerCase()
      const dep = (p.departureCity || '').toLowerCase()
      const dest = (p.destinationCity || '').toLowerCase()
      return title.includes(kw) || dep.includes(kw) || dest.includes(kw)
    })
  }, [products, searchKeyword])

  const columns = useMemo<UnifiedColumn<any>[]>(
    () => [
      {
        key: 'coverImage',
        title: '封面',
        width: 80,
        render: (_val, prod) => (
          <img
            src={prod.coverImage}
            alt={prod.title}
            className="h-12 w-16 rounded object-cover border"
          />
        ),
      },
      {
        key: 'info',
        title: '线路信息',
        className: 'max-w-xs',
        render: (_val, prod) => (
          <div>
            <div className="font-semibold text-sm line-clamp-1">{prod.title}</div>
            <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              {prod.departureCity} ➔ {prod.destinationCity}
            </div>
          </div>
        ),
      },
      {
        key: 'serviceType',
        title: '服务类型',
        render: (_val, prod) => (
          <Badge variant="outline" className="text-xs">
            {prod.serviceType === 'day_charter' && '经典日租10h'}
            {prod.serviceType === 'airport_transfer' && 'VIP接送机'}
            {prod.serviceType === 'multi_day' && '多日深度游'}
          </Badge>
        ),
      },
      {
        key: 'originalPrice',
        title: '门市基准价',
        render: (_val, prod) => (
          <div>
            <span className="font-semibold">¥ {Number(prod.originalPrice).toLocaleString()}</span>
            <span className="text-[10px] text-muted-foreground block">/车起</span>
          </div>
        ),
      },
      {
        key: 'isMemberDiscount',
        title: '会员尊享特权',
        render: (_val, prod) => {
          if (prod.isMemberDiscount === false) {
            return (
              <Badge variant="secondary" className="text-muted-foreground text-[10px]">
                不参与折扣
              </Badge>
            )
          }
          const orig = parseFloat(prod.originalPrice)
          const blackCardPrice =
            !isNaN(orig) && orig > 0
              ? orig * 0.8 < 1
                ? (orig * 0.8).toFixed(2)
                : Math.round(orig * 0.8).toLocaleString()
              : '-'
          return (
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-primary text-xs font-mono">¥ {blackCardPrice}</span>
                <Badge variant="outline" className="text-[10px] px-1 py-0 border-amber-500/40 text-amber-600 bg-amber-500/5 font-normal">
                  最高 8 折
                </Badge>
              </div>
              <span className="text-[10px] text-muted-foreground block">
                按会员会籍 8 ~ 95 折
              </span>
            </div>
          )
        },
      },
      {
        key: 'vehicleModels',
        title: '适用车型',
        className: 'text-xs max-w-[150px]',
        render: (_val, prod) => (
          <span className="line-clamp-1">{prod.vehicleModels?.join(', ')}</span>
        ),
      },
      {
        key: 'isHotRecommend',
        title: '热推',
        align: 'center',
        render: (_val, prod) => (
          <Switch
            checked={prod.isHotRecommend}
            onCheckedChange={() => handleToggleRecommend(prod.id)}
          />
        ),
      },
      {
        key: 'status',
        title: '上架状态',
        render: (_val, prod) => (
          <div className="flex items-center gap-2">
            <Switch
              checked={prod.status === 'active'}
              onCheckedChange={() => handleToggleStatus(prod.id)}
            />
            <span className="text-xs">
              {prod.status === 'active' ? (
                <span className="text-green-600 font-medium">已上架</span>
              ) : (
                <span className="text-muted-foreground">已下架</span>
              )}
            </span>
          </div>
        ),
      },
      {
        key: 'actions',
        title: '操作',
        align: 'right',
        render: (_val, prod) => (
          <div className="flex items-center justify-end space-x-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleOpenModal(prod)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive"
              onClick={() => handleDeleteProduct(prod.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [categories, products]
  )

  const calcTierPrice = (rate: number) => {
    const p = parseFloat(form.originalPrice)
    if (isNaN(p) || p <= 0) return '-'
    const val = p * rate
    if (val < 1) {
      return val.toFixed(2)
    }
    return Math.round(val).toLocaleString()
  }

  return (
    <>
      <Header fixed>
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-bold">商品管理中心</h1>
          <Badge variant="outline" className="ml-2 font-mono text-xs">
            ROUTE CATALOG
          </Badge>
        </div>
        <div className="ml-auto flex items-center space-x-4">
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main fixed>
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

        <UnifiedTable
          title="包车线路商品货架"
          description="管理展示在移动端小程序首页的全部行程路线、基准价格、会员8.8折以及车辆规格。"
          badge={<Badge variant="secondary">共 {filteredProducts.length} 条线路</Badge>}
          search={{
            value: searchKeyword,
            onChange: setSearchKeyword,
            placeholder: '搜索线路标题、出发/目的地城市...',
          }}
          filters={[
            {
              id: 'category',
              placeholder: '目的地分类',
              value: filterCategory,
              options: [
                { label: '全部分类', value: 'all' },
                ...categories.map((c) => ({ label: c.name, value: c.code })),
              ],
              onChange: setFilterCategory,
              widthClass: 'w-[150px]',
            },
            {
              id: 'status',
              placeholder: '上架状态',
              value: filterStatus,
              options: [
                { label: '全部状态', value: 'all' },
                { label: '已上架', value: 'active' },
                { label: '已下架/草稿', value: 'draft' },
              ],
              onChange: setFilterStatus,
              widthClass: 'w-[120px]',
            },
          ]}
          extraActions={
            <Button onClick={() => handleOpenModal()} disabled={loading} className="gap-1.5 h-9">
              <Plus className="h-4 w-4" />
              新增包车线路
            </Button>
          }
          columns={columns}
          data={filteredProducts}
          loading={loading}
          emptyText="暂无包车线路商品"
          emptyDescription="点击右上角「新增包车线路」立即上架自营线路"
        />

        {/* 新增/编辑商品大弹窗 */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? '编辑包车线路商品' : '新建包车线路商品'}</DialogTitle>
              <DialogDescription>
                配置线路名称、出发/到达城市、定价策略、车型配置与行程图文亮点。
              </DialogDescription>
            </DialogHeader>

            <Tabs value={activeFormTab} onValueChange={setActiveFormTab} className="py-2">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic" className="flex items-center gap-1.5 text-xs">
                  <FileText className="h-3.5 w-3.5" />
                  基本信息
                </TabsTrigger>
                <TabsTrigger value="pricing" className="flex items-center gap-1.5 text-xs">
                  <DollarSign className="h-3.5 w-3.5" />
                  价格与会员折扣
                </TabsTrigger>
                <TabsTrigger value="fleet" className="flex items-center gap-1.5 text-xs">
                  <Car className="h-3.5 w-3.5" />
                  车型与运力
                </TabsTrigger>
                <TabsTrigger value="rules" className="flex items-center gap-1.5 text-xs">
                  <Tag className="h-3.5 w-3.5" />
                  行程与规则
                </TabsTrigger>
              </TabsList>

              {/* Tab 1: 基本信息 */}
              <TabsContent value="basic" className="space-y-4 pt-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold flex items-center">
                    <span className="text-red-500 mr-1">*</span>
                    线路商品全称
                  </label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="如：【富士山全景经典】新仓山浅间公园 + 日川时计店 + 河口湖 纯玩一日"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">副标题 / 卖点标语</label>
                  <Input
                    value={form.subTitle}
                    onChange={(e) => setForm({ ...form, subTitle: e.target.value })}
                    placeholder="如：经典日租 · 10小时包车随行 · 纯玩无购物"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold flex items-center">
                      <span className="text-red-500 mr-1">*</span>
                      服务类型
                    </label>
                    <Select
                      value={form.serviceType}
                      onValueChange={(val) => setForm({ ...form, serviceType: val })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="day_charter">经典日租 10小时</SelectItem>
                        <SelectItem value="airport_transfer">VIP机场接送机</SelectItem>
                        <SelectItem value="multi_day">多日深度定制</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold flex items-center">
                      <span className="text-red-500 mr-1">*</span>
                      出发城市
                    </label>
                    <Input
                      value={form.departureCity}
                      onChange={(e) => setForm({ ...form, departureCity: e.target.value })}
                      placeholder="如：东京出发"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold flex items-center">
                      <span className="text-red-500 mr-1">*</span>
                      目的地/核心景区
                    </label>
                    <Input
                      value={form.destinationCity}
                      onChange={(e) => setForm({ ...form, destinationCity: e.target.value })}
                      placeholder="如：富士山·箱根"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold flex items-center">
                    <span className="text-red-500 mr-1">*</span>
                    线路封面大图 (16:9 场景主图)
                  </label>
                  <ImageUpload
                    value={form.coverImage || ''}
                    onChange={(url) => setForm({ ...form, coverImage: url })}
                    folder="routes"
                    aspectRatio="video"
                    placeholder="点击或拖拽上传线路封面大图"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">行程相册图集 (最多8张，支持批量多选)</label>
                  <MultiImageUpload
                    value={
                      Array.isArray(form.images)
                        ? form.images
                        : form.images
                          ? form.images.split('\n').filter(Boolean)
                          : []
                    }
                    onChange={(urls) => setForm({ ...form, images: urls.join('\n') })}
                    folder="routes"
                    maxCount={8}
                  />
                </div>
              </TabsContent>

              {/* Tab 2: 价格与会员特权 (统一按人民币结算，直接关联全局会员会籍折扣) */}
              <TabsContent value="pricing" className="space-y-4 pt-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold flex items-center whitespace-nowrap">
                      <span className="text-red-500 mr-1">*</span>
                      基准门市原价 (元)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.originalPrice}
                      onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                      placeholder="请输入线路价格 (元)"
                    />
                  </div>
                  <div className="space-y-2 flex flex-col justify-end">
                    <div className="flex items-center justify-between border rounded-md px-3 py-2 bg-muted/10 h-9">
                      <label htmlFor="mem-disc-sw" className="text-xs font-medium cursor-pointer">
                        参与会员会籍折扣特权
                      </label>
                      <Switch
                        checked={form.isMemberDiscount}
                        onCheckedChange={(val) => setForm({ ...form, isMemberDiscount: val })}
                        id="mem-disc-sw"
                      />
                    </div>
                  </div>
                </div>

                {/* 会员等级折扣联动与试算阶梯展示 */}
                {form.isMemberDiscount ? (
                  <div className="rounded-lg border bg-muted/20 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <Tag className="h-3.5 w-3.5 text-amber-500" />
                        <span>全局会员会籍特权联动 (直接计算会员折扣)</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] font-normal border-amber-500/30 text-amber-600 bg-amber-500/5">
                        全单 8 ~ 95 折 · 下单按会籍动态抵扣
                      </Badge>
                    </div>

                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      本线路商品开启特权后，直接遵从系统全局会员阶梯折扣。用户下单预订时，系统将根据其个人会员钱包等级（银卡/金卡/钻卡/黑金卡）自动抵扣对应金额，无需单独配置固定折扣率。
                    </p>

                    {/* 四大会籍等级实时折后价试算 (防止低价/小数被抹零) */}
                    <div className="grid grid-cols-4 gap-2 pt-1">
                      <div className="rounded-md border bg-background p-2 text-center">
                        <div className="text-[10px] text-muted-foreground">银卡 VIP (95折)</div>
                        <div className="text-xs font-mono font-bold text-foreground mt-0.5">
                          ¥ {calcTierPrice(0.95)}
                        </div>
                      </div>
                      <div className="rounded-md border bg-background p-2 text-center">
                        <div className="text-[10px] text-muted-foreground">金卡 VIP (9折)</div>
                        <div className="text-xs font-mono font-bold text-foreground mt-0.5">
                          ¥ {calcTierPrice(0.90)}
                        </div>
                      </div>
                      <div className="rounded-md border bg-background p-2 text-center">
                        <div className="text-[10px] text-muted-foreground">钻卡 VIP (85折)</div>
                        <div className="text-xs font-mono font-bold text-foreground mt-0.5">
                          ¥ {calcTierPrice(0.85)}
                        </div>
                      </div>
                      <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-2 text-center">
                        <div className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold">黑金卡 VIP (8折)</div>
                        <div className="text-xs font-mono font-bold text-amber-600 mt-0.5">
                          ¥ {calcTierPrice(0.80)}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground bg-muted/10">
                    本商品已关闭会员折扣特权，所有会员均按基准门市原价支付。
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold">超时费标准 (元/小时)</label>
                    <Input
                      type="number"
                      value={form.overtimeRate}
                      onChange={(e) => setForm({ ...form, overtimeRate: e.target.value })}
                      placeholder="如 300 元/小时"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold">超公里加收标准 (元/公里)</label>
                    <Input
                      type="number"
                      value={form.extraKmRate}
                      onChange={(e) => setForm({ ...form, extraKmRate: e.target.value })}
                      placeholder="如 20 元/公里"
                    />
                  </div>
                </div>
              </TabsContent>

              {/* Tab 3: 车型与运力 */}
              <TabsContent value="fleet" className="space-y-4 pt-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">支持推荐车型 (以逗号分隔)</label>
                  <Input
                    value={form.vehicleModels}
                    onChange={(e) => setForm({ ...form, vehicleModels: e.target.value })}
                    placeholder="丰田埃尔法7座, 雷克萨斯 LM 300h, 丰田海狮 VIP 商务"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold">最大核载乘客人数</label>
                    <Input
                      type="number"
                      value={form.maxPassengers}
                      onChange={(e) => setForm({ ...form, maxPassengers: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold">最大行李件数 (28寸)</label>
                    <Input
                      type="number"
                      value={form.maxLuggages}
                      onChange={(e) => setForm({ ...form, maxLuggages: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">免费配备车内设施 (以逗号分隔)</label>
                  <Input
                    value={form.amenities}
                    onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                    placeholder="车载高速Wi-Fi, 天然矿泉水, 儿童安全座椅, 雨伞"
                  />
                </div>
              </TabsContent>

              {/* Tab 4: 行程亮点与规则 */}
              <TabsContent value="rules" className="space-y-4 pt-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">核心亮点标签 (以逗号分隔)</label>
                  <Input
                    value={form.highlights}
                    onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                    placeholder="新仓山鸟居机位, 日川时计店打卡, 纯玩无隐形消费"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold">费用包含 (以逗号分隔)</label>
                    <Textarea
                      rows={2}
                      value={form.priceIncluded}
                      onChange={(e) => setForm({ ...form, priceIncluded: e.target.value })}
                      placeholder="车辆及燃油费, 高速公路过路费, 司导服务费"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold">费用不含 (以逗号分隔)</label>
                    <Textarea
                      rows={2}
                      value={form.priceExcluded}
                      onChange={(e) => setForm({ ...form, priceExcluded: e.target.value })}
                      placeholder="自理正餐门票, 超时加收"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">退改保障规则说明</label>
                  <Input
                    value={form.cancelPolicy}
                    onChange={(e) => setForm({ ...form, cancelPolicy: e.target.value })}
                    placeholder="出发前48小时免费取消全额退款；24小时内退款50%。"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold">展示排序权重 (越小越靠前)</label>
                    <Input
                      type="number"
                      value={form.sortOrder}
                      onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-6">
                    <label className="text-xs font-semibold">设为首页热选推荐</label>
                    <Switch
                      checked={form.isHotRecommend}
                      onCheckedChange={(val) => setForm({ ...form, isHotRecommend: val })}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <DialogFooter className="border-t pt-3">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveProduct}>保存线路商品</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
