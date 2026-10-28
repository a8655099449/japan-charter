import { useSearch } from '@tanstack/react-router'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthLayout } from '../auth-layout'
import { UserAuthForm } from './components/user-auth-form'

export function SignIn() {
  const { redirect } = useSearch({ from: '/(auth)/sign-in' })

  return (
    <AuthLayout>
      <Card className='w-[380px] sm:w-[420px] shadow-xl border-border/80 bg-card/95 backdrop-blur gap-4'>
        <CardHeader className='pb-3'>
          <CardTitle className='text-xl font-bold tracking-tight'>系统账号登录</CardTitle>
          <CardDescription className='text-xs sm:text-sm text-muted-foreground'>
            请输入管理员或员工账号与密码登录雅行日本运营调度中台
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UserAuthForm redirectTo={redirect} />
        </CardContent>
        <CardFooter className='pt-0'>
          <p className='w-full text-center text-xs text-muted-foreground/70'>
            © 2026 雅行日本 · 株式会社 雅行国际出行 · 安全合规保护
          </p>
        </CardFooter>
      </Card>
    </AuthLayout>
  )
}
