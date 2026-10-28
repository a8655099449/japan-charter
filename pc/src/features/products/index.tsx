import { useState, useEffect } from 'react'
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
  Search,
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    loadData()
  }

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

        {/* 顶部过滤控制台 */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <form onSubmit={handleSearch} className="flex flex-1 items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="搜索线路标题、出发/目的地城市..."
                    className="pl-8"
                  />
                </div>
                <Button type="submit" variant="secondary" size="sm">
                  搜索
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-3">
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-[150px] h-9">
                    <SelectValue placeholder="目的地分类" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部分类</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.code}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[120px] h-9">
                    <SelectValue placeholder="上架状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="active">已上架</SelectItem>
                    <SelectItem value="draft">已下架/草稿</SelectItem>
                  </SelectContent>
                </Select>

                <Button onClick={() => handleOpenModal()} disabled={loading} className="gap-1.5 h-9">
                  <Plus className="h-4 w-4" />
                  新增包车线路
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 商品表格 */}
        <Card>
          <CardHeader className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">包车线路商品货架</CardTitle>
                <CardDescription>
                  管理展示在移动端小程序首页的全部行程路线、基准价格、会员8.8折以及车辆规格。
                </CardDescription>
              </div>
              <Badge variant="secondary">共 {products.length} 条线路</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">封面</TableHead>
                  <TableHead>线路信息</TableHead>
                  <TableHead>服务类型</TableHead>
                  <TableHead>门市基准价</TableHead>
                  <TableHead>黑卡会员价 (8.8折)</TableHead>
                  <TableHead>适用车型</TableHead>
                  <TableHead>热推</TableHead>
                  <TableHead>上架状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-32 text-center text-muted-foreground">
                      暂无包车线路商品，点击右上角立即新增
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((prod) => (
                    <TableRow key={prod.id}>
                      <TableCell>
                        <img
                          src={prod.coverImage}
                          alt={prod.title}
                          className="h-12 w-16 rounded object-cover border"
                        />
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="font-semibold text-sm line-clamp-1">{prod.title}</div>
                        <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {prod.departureCity} ➔ {prod.destinationCity}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {prod.serviceType === 'day_charter' && '经典日租10h'}
                          {prod.serviceType === 'airport_transfer' && 'VIP接送机'}
                          {prod.serviceType === 'multi_day' && '多日深度游'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold">
                          ¥ {prod.originalPrice.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-muted-foreground block">/车起</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-primary">
                            ¥ {prod.memberPrice.toLocaleString()}
                          </span>
                          <Badge variant="secondary" className="text-[10px] px-1 py-0 bg-primary/10 text-primary">
                            {prod.discountRate ? `${(Number(prod.discountRate) * 10).toFixed(1)}折` : '8.8折'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs max-w-[150px]">
                        <span className="line-clamp-1">{prod.vehicleModels?.join(', ')}</span>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={prod.isHotRecommend}
                          onCheckedChange={() => handleToggleRecommend(prod.id)}
                        />
                      </TableCell>
                      <TableCell>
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
                      </TableCell>
                      <TableCell className="text-right space-x-1">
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
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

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

              {/* Tab 2: 价格与会员特权 (全部统一按人民币结算，移除币种切换，防止文字折行) */}
              <TabsContent value="pricing" className="space-y-4 pt-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold flex items-center whitespace-nowrap">
                      <span className="text-red-500 mr-1">*</span>
                      基准门市原价 (元)
                    </label>
                    <Input
                      type="number"
                      value={form.originalPrice}
                      onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                      placeholder="请输入线路价格 (元)"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold whitespace-nowrap block">
                      会员折扣率 (如 0.88 为 8.8折)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={form.discountRate}
                      onChange={(e) => setForm({ ...form, discountRate: e.target.value })}
                      placeholder="0.88"
                    />
                  </div>
                </div>

                {/* 会员价自动联动计算展示 (统一人民币) */}
                <div className="rounded-lg border bg-muted/30 p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block">
                      黑卡会员预计专享价 (自动计算)
                    </span>
                    <span className="text-lg font-bold text-primary">
                      ¥ {form.originalPrice && form.discountRate ? Math.round(Number(form.originalPrice) * Number(form.discountRate)).toLocaleString() : '0'} 元
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={form.isMemberDiscount}
                      onCheckedChange={(val) => setForm({ ...form, isMemberDiscount: val })}
                      id="mem-disc-sw"
                    />
                    <label htmlFor="mem-disc-sw" className="text-xs font-semibold cursor-pointer">
                      开启会员折扣特权
                    </label>
                  </div>
                </div>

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
