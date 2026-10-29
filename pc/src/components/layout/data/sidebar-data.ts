import {
  Users,
  ShieldCheck,
  AudioWaveform,
  Command,
  GalleryVerticalEnd,
  FolderTree,
  Menu,
  SlidersHorizontal,
  Megaphone,
  Compass,
  Crown,
  Receipt,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'root (超级管理员)',
    email: 'root@miyabi-japan.com',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'NAGIO',
      logo: Command,
      plan: '高端包车管理系统',
    },
    {
      name: '东京运营中心',
      logo: GalleryVerticalEnd,
      plan: 'Tokyo Fleet HQ',
    },
    {
      name: '关西服务部',
      logo: AudioWaveform,
      plan: 'Osaka & Kyoto Branch',
    },
  ],
  navGroups: [
    {
      title: '系统核心',
      items: [
        {
          title: '营销配置',
          url: '/marketing',
          icon: Megaphone,
        },
        {
          title: '商品管理',
          url: '/products',
          icon: Compass,
        },
        {
          title: '会员管理',
          url: '/members',
          icon: Crown,
        },
        {
          title: '账单管理',
          url: '/billing',
          icon: Receipt,
        },
        {
          title: '菜单管理',
          icon: FolderTree,
          items: [
            {
              title: '用户管理',
              url: '/menu-management/users',
              icon: Users,
            },
            {
              title: '菜单管理',
              url: '/menu-management/menus',
              icon: Menu,
            },
            {
              title: '权限管理',
              url: '/menu-management/roles',
              icon: ShieldCheck,
            },
            {
              title: '字段管理',
              url: '/menu-management/fields',
              icon: SlidersHorizontal,
            },
          ],
        },
      ],
    },
  ],
}
