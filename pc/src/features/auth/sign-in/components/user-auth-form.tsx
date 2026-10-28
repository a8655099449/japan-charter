import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { Loader2, LogIn, User, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { authApi } from '@/lib/api-client'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/password-input'

const formSchema = z.object({
  username: z.string().min(1, '请输入系统登录账号 (如: root)'),
  password: z.string().min(1, '请输入登录密码'),
})

interface UserAuthFormProps extends React.HTMLAttributes<HTMLFormElement> {
  redirectTo?: string
}

export function UserAuthForm({
  className,
  redirectTo,
  ...props
}: UserAuthFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { auth } = useAuthStore()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  })

  async function onSubmit(data: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true)

      // 请求后端 NestJS /api/auth/login 进行真实凭据认证
      const res = await authApi.login({
        username: data.username.trim(),
        password: data.password,
      })

      // 固化登录态与 Token
      auth.setUser(res.user)
      auth.setAccessToken(res.accessToken)

      toast.success(`欢迎登录，${res.user.name || res.user.username}！`)

      // 跳转目标路由（默认进入用户管理，并智能校验权限以防重定向至越权页面）
      let targetPath = redirectTo && redirectTo !== '/sign-in' ? redirectTo : '/menu-management/users'
      const permissions = res.user?.permissions || []
      const isSuperAdmin = permissions.includes('*') || res.user?.role === 'super_admin' || res.user?.username === 'root'
      if (!isSuperAdmin) {
        if (targetPath.includes('/roles') && !permissions.includes('system:role:list')) {
          targetPath = '/menu-management/users'
        }
        if (targetPath.includes('/menus') && !permissions.includes('system:menu:list')) {
          targetPath = '/menu-management/users'
        }
        if (targetPath.includes('/fields') && !permissions.includes('system:field:list')) {
          targetPath = '/menu-management/users'
        }
      }
      navigate({ to: targetPath, replace: true })
    } catch (err: any) {
      console.error('登录失败:', err)
      const errorMsg =
        err?.response?.data?.message ||
        (err?.response?.status === 401 ? '账号或密码错误，请检查核对' : '登录服务异常，请稍后重试')
      toast.error(errorMsg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('grid gap-4', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='username'
          render={({ field }) => (
            <FormItem>
              <FormLabel className='flex items-center gap-1.5 text-xs font-semibold'>
                <User className='size-3.5 text-muted-foreground' />
                <span>系统账号</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder='请输入账号'
                  autoComplete='username'
                  disabled={isLoading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem>
              <FormLabel className='flex items-center gap-1.5 text-xs font-semibold'>
                <Lock className='size-3.5 text-muted-foreground' />
                <span>登录密码</span>
              </FormLabel>
              <FormControl>
                <PasswordInput
                  placeholder='请输入登录密码'
                  autoComplete='current-password'
                  disabled={isLoading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button className='mt-3 w-full h-10 gap-2 font-medium' disabled={isLoading} type='submit'>
          {isLoading ? <Loader2 className='size-4 animate-spin' /> : <LogIn className='size-4' />}
          <span>{isLoading ? '正在验证身份...' : '立即登录'}</span>
        </Button>
      </form>
    </Form>
  )
}
