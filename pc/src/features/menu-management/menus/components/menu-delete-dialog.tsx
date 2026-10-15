import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { MenuItem } from '../types'

interface MenuDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  menu: MenuItem | null
  onConfirm: (menu: MenuItem) => void
}

export function MenuDeleteDialog({
  open,
  onOpenChange,
  menu,
  onConfirm,
}: MenuDeleteDialogProps) {
  if (!menu) return null

  const hasChildren = menu.children && menu.children.length > 0

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认删除该菜单节点？</AlertDialogTitle>
          <AlertDialogDescription>
            确定要删除菜单 <span className='font-semibold text-foreground'>「{menu.title}」</span> 吗？
            {hasChildren && (
              <span className='block mt-2 text-rose-500 font-medium'>
                注意：该节点包含 {menu.children?.length} 个子菜单或按钮权限，删除后其下属所有子节点将一并被级联移除！
              </span>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction
            className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
            onClick={() => {
              onConfirm(menu)
              onOpenChange(false)
            }}
          >
            确认删除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
