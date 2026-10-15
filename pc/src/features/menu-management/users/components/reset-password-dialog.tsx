import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { UserItem } from '../types'

interface ResetPasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: UserItem | null
  onReset: (user: UserItem, newPass: string) => void
}

export function ResetPasswordDialog({
  open,
  onOpenChange,
  user,
  onReset,
}: ResetPasswordDialogProps) {
  const [newPassword, setNewPassword] = useState('Miyabi@2026!')

  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[420px]'>
        <DialogHeader>
          <DialogTitle>重置用户密码</DialogTitle>
          <DialogDescription>
            为用户 <span className='font-semibold text-foreground'>{user.name}</span> ({user.username}) 生成新的初始登录密码。
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-2'>
          <div className='space-y-2'>
            <Label htmlFor='new-pass'>临时初始密码</Label>
            <Input
              id='new-pass'
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder='输入新的强密码'
            />
            <p className='text-xs text-muted-foreground'>
              用户下次登录后将被要求强制修改密码并绑定安全二次验证 (MFA)。
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            onClick={() => {
              onReset(user, newPassword)
              onOpenChange(false)
            }}
          >
            确认重置
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
