import { Link } from '@tanstack/react-router'
import {
  Users,
  Menu,
  ShieldCheck,
  SlidersHorizontal,
  ArrowRight,
  Layers,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ProfileDropdown } from '@/components/profile-dropdown'

export function MenuManagementOverview() {
  const modules = [
    {
      title: '用户管理',
      description: '统一维护东京、大阪及北海道各分部运营主管、调度员、客服与财务人员后台账号。',
      icon: Users,
      href: '/menu-management/users',
      color: 'text-blue-500 bg-blue-500/10 border-blue-200 dark:border-blue-800',
      badge: '账号 & 状态',
    },
    {
      title: '菜单管理',
      description: '动态配置后台导航目录、页面组件挂载路由、Lucide 图标以及按钮级鉴权节点。',
      icon: Menu,
      href: '/menu-management/menus',
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-200 dark:border-emerald-800',
      badge: '树形路由 & 按钮',
    },
    {
      title: '权限管理',
      description: '基于 RBAC 角色体系细化数据隔离范围（全局/车队/个人），交互式勾选细粒度权限树。',
      icon: ShieldCheck,
      href: '/menu-management/roles',
      color: 'text-purple-500 bg-purple-500/10 border-purple-200 dark:border-purple-800',
      badge: 'RBAC 角色树',
    },
    {
      title: '字段管理',
      description: '灵活定制豪华车型字典、接送机与定制游场景、绿牌资质认证及多币种结算通道。',
      icon: SlidersHorizontal,
      href: '/menu-management/fields',
      color: 'text-amber-500 bg-amber-500/10 border-amber-200 dark:border-amber-800',
      badge: '业务数据字典',
    },
  ]

  return (
    <>
      <Header fixed>
        <Search className='me-auto' />
        <ThemeSwitch />
        <ProfileDropdown />
      </Header>

      <Main className='flex flex-1 flex-col gap-6'>
        <div>
          <div className='flex items-center gap-2 text-primary text-sm font-semibold mb-1'>
            <Layers className='size-4' />
            雅行日本 · 系统基础底座
          </div>
          <h1 className='text-3xl font-bold tracking-tight'>菜单与系统管理中心</h1>
          <p className='text-muted-foreground mt-1 max-w-2xl text-sm'>
            负责雅行日本管理中台的核心基础设施运作，涵盖人员身份、动态路由、数据权限隔离以及业务字典属性。
          </p>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          {modules.map((m) => {
            const Icon = m.icon
            return (
              <Card key={m.title} className='border shadow-sm hover:shadow-md transition-all group'>
                <CardHeader className='pb-3'>
                  <div className='flex items-center justify-between'>
                    <div className={`p-2.5 rounded-xl border ${m.color}`}>
                      <Icon className='size-6' />
                    </div>
                    <span className='text-xs font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground'>
                      {m.badge}
                    </span>
                  </div>
                  <CardTitle className='text-lg font-bold mt-3 group-hover:text-primary transition-colors'>
                    {m.title}
                  </CardTitle>
                  <CardDescription className='text-xs leading-relaxed'>
                    {m.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className='pt-0'>
                  <Button variant='outline' size='sm' asChild className='w-full justify-between group-hover:border-primary'>
                    <Link to={m.href}>
                      进入{m.title}
                      <ArrowRight className='size-4 ml-1 group-hover:translate-x-1 transition-transform' />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </Main>
    </>
  )
}
