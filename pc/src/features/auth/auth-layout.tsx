import { Car, ShieldCheck } from 'lucide-react'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className='relative container grid min-h-svh max-w-none items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20'>
      <div className='mx-auto flex w-full flex-col justify-center space-y-4 py-8 sm:p-8'>
        {/* 系统品牌头部 */}
        <div className='mb-2 flex flex-col items-center justify-center text-center'>
          <div className='flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 mb-3'>
            <Car className='size-6' />
          </div>
          <div className='flex items-center gap-2'>
            <h1 className='text-2xl font-bold tracking-tight text-foreground'>雅行日本 · 高端包车中台</h1>
            <span className='inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary border border-primary/20'>
              <ShieldCheck className='size-3' /> RBAC
            </span>
          </div>
          <p className='text-xs text-muted-foreground mt-1'>
            Miyabi Japan VIP Charter Admin · 中日跨境商务出行与车队调度系统
          </p>
        </div>

        {children}
      </div>
    </div>
  )
}
