import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MenuItem } from '../types'

const menuSchema = z.object({
  title: z.string().min(2, '请输入菜单名称'),
  type: z.enum(['directory', 'menu', 'button']),
  path: z.string(),
  component: z.string(),
  icon: z.string(),
  permission: z.string(),
  sort: z.number().min(0, '排序值需大于等于0'),
  visible: z.boolean(),
  keepAlive: z.boolean(),
  parentId: z.string().nullable(),
})

type MenuFormValues = z.infer<typeof menuSchema>

interface MenuFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  menu?: MenuItem | null
  parentMenu?: MenuItem | null
  parentOptions: { id: string; title: string }[]
  onSubmit: (values: MenuFormValues) => void
}

export function MenuFormDialog({
  open,
  onOpenChange,
  menu,
  parentMenu,
  parentOptions,
  onSubmit,
}: MenuFormDialogProps) {
  const form = useForm<MenuFormValues>({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      title: '',
      type: 'menu',
      path: '',
      component: '',
      icon: 'Layers',
      permission: '',
      sort: 1,
      visible: true,
      keepAlive: false,
      parentId: null,
    },
  })

  useEffect(() => {
    if (menu) {
      form.reset({
        title: menu.title,
        type: menu.type,
        path: menu.path || '',
        component: menu.component || '',
        icon: menu.icon || '',
        permission: menu.permission || '',
        sort: menu.sort,
        visible: menu.visible,
        keepAlive: menu.keepAlive || false,
        parentId: menu.parentId || null,
      })
    } else if (parentMenu) {
      form.reset({
        title: '',
        type: parentMenu.type === 'directory' ? 'menu' : 'button',
        path: '',
        component: '',
        icon: 'FileText',
        permission: '',
        sort: (parentMenu.children?.length || 0) + 1,
        visible: true,
        keepAlive: false,
        parentId: parentMenu.id,
      })
    } else {
      form.reset({
        title: '',
        type: 'menu',
        path: '',
        component: '',
        icon: 'LayoutGrid',
        permission: '',
        sort: parentOptions.length + 1,
        visible: true,
        keepAlive: false,
        parentId: null,
      })
    }
  }, [menu, parentMenu, parentOptions, form, open])

  const handleSubmit = (values: MenuFormValues) => {
    onSubmit(values)
    onOpenChange(false)
  }

  const selectedType = form.watch('type')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[560px]'>
        <DialogHeader>
          <DialogTitle>
            {menu ? '编辑系统菜单节点' : parentMenu ? `新增「${parentMenu.title}」子节点` : '新增顶级菜单节点'}
          </DialogTitle>
          <DialogDescription>
            配置路由导航、页面组件挂载与细粒度权限标识。
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='type'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>节点类型</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='选择类型' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='directory'>目录 (Directory)</SelectItem>
                        <SelectItem value='menu'>菜单 (Menu)</SelectItem>
                        <SelectItem value='button'>按钮权限 (Button)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='parentId'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>上级节点</FormLabel>
                    <Select
                      onValueChange={(val) => field.onChange(val === 'root' ? null : val)}
                      value={field.value || 'root'}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='顶级目录' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='root'>顶级目录 (根节点)</SelectItem>
                        {parentOptions.map((opt) => (
                          <SelectItem key={opt.id} value={opt.id}>
                            {opt.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='title'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>菜单显示名称</FormLabel>
                    <FormControl>
                      <Input placeholder='例如 司导人才资质' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='sort'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>排序序号</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        placeholder='1'
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {selectedType !== 'button' && (
              <div className='grid grid-cols-2 gap-4'>
                <FormField
                  control={form.control}
                  name='path'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>路由路径 (Path)</FormLabel>
                      <FormControl>
                        <Input placeholder='例如 /charter/drivers' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='icon'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lucide 图标名</FormLabel>
                      <FormControl>
                        <Input placeholder='例如 Users / Car / Shield' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {selectedType === 'menu' && (
              <FormField
                control={form.control}
                name='component'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>组件挂载路径</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='例如 @/features/charter/drivers/index.tsx'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name='permission'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>权限标识符 (Permission Code)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='例如 charter:driver:list 或 system:menu:add'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='flex items-center justify-between rounded-lg border p-3'>
              <div className='space-y-0.5'>
                <div className='text-sm font-medium'>侧边栏显示状态</div>
                <div className='text-xs text-muted-foreground'>
                  关闭后该项不会渲染在左侧菜单栏中，但仍可通过权限鉴权访问。
                </div>
              </div>
              <FormField
                control={form.control}
                name='visible'
                render={({ field }) => (
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                )}
              />
            </div>

            <DialogFooter className='pt-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button type='submit'>
                {menu ? '保存修改' : '确认新增'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
