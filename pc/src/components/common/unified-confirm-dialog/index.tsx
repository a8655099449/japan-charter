import React, { useState } from 'react'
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
import { buttonVariants } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface UnifiedConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  confirmText?: string
  cancelText?: string
  variant?: 'destructive' | 'default'
  onConfirm: () => Promise<boolean | void> | boolean | void
  isConfirming?: boolean
}

export function UnifiedConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = '确认',
  cancelText = '取消',
  variant = 'destructive',
  onConfirm,
  isConfirming = false,
}: UnifiedConfirmDialogProps) {
  const [localConfirming, setLocalConfirming] = useState(false)

  const handleAction = async (e: React.MouseEvent) => {
    e.preventDefault()
    try {
      setLocalConfirming(true)
      const res = await onConfirm()
      if (res === false) {
        return
      }
      onOpenChange(false)
    } catch (err) {
      console.error('确认操作异常:', err)
      // 发生异常时不自动关闭弹窗
    } finally {
      setLocalConfirming(false)
    }
  }

  const loading = isConfirming || localConfirming

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='sm:max-w-md'>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-base font-semibold text-foreground'>
            {title}
          </AlertDialogTitle>
          {description && (
            <AlertDialogDescription className='text-xs sm:text-sm text-muted-foreground'>
              {description}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter className='gap-2 sm:gap-0 pt-2'>
          <AlertDialogCancel
            disabled={loading}
            onClick={() => onOpenChange(false)}
            className='h-9 text-xs sm:text-sm'
          >
            {cancelText}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={loading}
            onClick={handleAction}
            className={cn(
              buttonVariants({ variant: variant === 'destructive' ? 'destructive' : 'default' }),
              'h-9 text-xs sm:text-sm gap-1.5'
            )}
          >
            {loading && <Loader2 className='size-3.5 animate-spin' />}
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
