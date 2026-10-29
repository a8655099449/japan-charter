import { ShieldCheck } from 'lucide-react'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className='relative container grid min-h-svh max-w-none items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20'>
      <div className='mx-auto flex w-full flex-col justify-center space-y-4 py-8 sm:p-8'>
        {/* 系统品牌头部 */}
        <div className='mb-2 flex flex-col items-center justify-center text-center'>
          <div className='flex size-14 items-center justify-center rounded-2xl bg-white shadow-md p-1 mb-3 border border-border/50'>
            <img src='/images/logo.png' alt='NAGIO Logo' className='w-full h-full object-contain rounded-xl' />
          </div>
          <div className='flex items-center gap-2'>
            <h1 className='text-2xl font-bold tracking-tight text-foreground'>NAGIO · 高端包车中台</h1>
            <span className='inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary border border-primary/20'>
              <ShieldCheck className='size-3' /> RBAC
            </span>
          </div>
          <p className='text-xs text-muted-foreground mt-1'>
            NAGIO VIP Charter Admin · 私享定制专车与车队调度中台
          </p>
        </div>

        {children}
      </div>
    </div>
  )
}
