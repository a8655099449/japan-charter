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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { UserItem } from '../types'

const userSchema = z.object({
  username: z.string().min(3, '用户名至少3位字符'),
  name: z.string().min(2, '请输入真实姓名'),
  phone: z.string().min(8, '请输入有效的联系电话'),
  email: z.string().email('请输入合规的邮箱格式'),
  role: z.string().min(1, '请选择用户所属角色'),
  department: z.string().min(2, '请输入所属部门或分支机构'),
  status: z.enum(['active', 'inactive', 'pending']),
})

type UserFormValues = z.infer<typeof userSchema>

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: UserItem | null
  onSubmit: (values: UserFormValues) => void
}

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  onSubmit,
}: UserFormDialogProps) {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: '',
      name: '',
      phone: '',
      email: '',
      role: 'dispatch_manager',
      department: '东京总部 · 运营指挥中心',
      status: 'active',
    },
  })

  useEffect(() => {
    if (user) {
      form.reset({
        username: user.username,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        department: user.department,
        status: user.status,
      })
    } else {
      form.reset({
        username: '',
        name: '',
        phone: '',
        email: '',
        role: 'dispatch_manager',
        department: '东京总部 · 运营指挥中心',
        status: 'active',
      })
    }
  }, [user, form, open])

  const handleSubmit = (values: UserFormValues) => {
    onSubmit(values)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[540px]'>
        <DialogHeader>
          <DialogTitle>{user ? '编辑系统用户' : '新建系统用户'}</DialogTitle>
          <DialogDescription>
            配置后台运营、车队调度员、双语司导或财务人员账号信息。
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>系统登录账号</FormLabel>
                    <FormControl>
                      <Input placeholder='例如 tokyo_dispatch' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>真实姓名 / 中日姓名</FormLabel>
                    <FormControl>
                      <Input placeholder='例如 田中 雅也 / Sato' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='phone'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>联系电话 (含国际区号)</FormLabel>
                    <FormControl>
                      <Input placeholder='+81 80-XXXX-XXXX' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>企业工作邮箱</FormLabel>
                    <FormControl>
                      <Input placeholder='name@miyabi-japan.com' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='role'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>分配权限角色</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='选择角色' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='super_admin'>超级管理员</SelectItem>
                        <SelectItem value='dispatch_manager'>调度主管</SelectItem>
                        <SelectItem value='fleet_coordinator'>车队调度员</SelectItem>
                        <SelectItem value='concierge_service'>VIP 客服专员</SelectItem>
                        <SelectItem value='finance_auditor'>财务出纳与对账</SelectItem>
                        <SelectItem value='driver_lead'>金牌司导组长</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='status'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>账号状态</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='选择状态' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='active'>正常启用</SelectItem>
                        <SelectItem value='inactive'>停用冻结</SelectItem>
                        <SelectItem value='pending'>待初始化激活</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name='department'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>所属运营机构 / 车队分支</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='例如 东京总部 · 运营指挥中心 / 关西车队服务部'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className='pt-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button type='submit'>
                {user ? '保存更新' : '确认创建'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
