import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export type UnifiedFormFieldType =
  | 'text'
  | 'password'
  | 'textarea'
  | 'number'
  | 'select'
  | 'switch'
  | 'radio'
  | 'custom'

export interface UnifiedFormFieldOption {
  label: string
  value: string | number | boolean
  description?: string
}

export interface UnifiedFormField<T = any> {
  name: string
  label: string
  type: UnifiedFormFieldType
  placeholder?: string
  description?: string
  required?: boolean
  disabled?: boolean
  defaultValue?: any
  options?: UnifiedFormFieldOption[]
  span?: 1 | 2 // 1 = 1 column, 2 = spans 2 columns
  visible?: (formValues: T) => boolean
  renderCustom?: (props: {
    value: any
    onChange: (val: any) => void
    formValues: T
    setFieldValue: (name: string, val: any) => void
  }) => React.ReactNode
}

export interface UnifiedFormDialogProps<T = any> {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  fields: UnifiedFormField<T>[]
  initialValues?: Partial<T>
  onSubmit: (values: T) => Promise<boolean | void> | boolean | void
  isSubmitting?: boolean
  submitText?: string
  cancelText?: string
  widthClass?: string
}

export function UnifiedFormDialog<T extends Record<string, any>>({
  open,
  onOpenChange,
  title,
  description,
  fields,
  initialValues,
  onSubmit,
  isSubmitting = false,
  submitText = '保存',
  cancelText = '取消',
  widthClass = 'max-w-xl',
}: UnifiedFormDialogProps<T>) {
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [localSubmitting, setLocalSubmitting] = useState(false)
  const prevOpenRef = React.useRef(false)

  // Sync initialValues ONLY when dialog transitions from closed to open
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      const defaults: Record<string, any> = {}
      fields.forEach((field) => {
        if (initialValues && initialValues[field.name as keyof T] !== undefined) {
          defaults[field.name] = initialValues[field.name as keyof T]
        } else if (field.defaultValue !== undefined) {
          defaults[field.name] = field.defaultValue
        } else if (field.type === 'switch') {
          defaults[field.name] = true
        } else if (field.type === 'number') {
          defaults[field.name] = 0
        } else {
          defaults[field.name] = ''
        }
      })
      setFormData(defaults)
      setErrors({})
      setShowPasswordMap({})
    }
    prevOpenRef.current = open
  }, [open, initialValues, fields])

  const setFieldValue = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const togglePasswordVisibility = (fieldName: string) => {
    setShowPasswordMap((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required fields
    const newErrors: Record<string, string> = {}
    fields.forEach((field) => {
      if (field.visible && !field.visible(formData as T)) {
        return
      }
      if (field.required) {
        const val = formData[field.name]
        if (val === undefined || val === null || val === '') {
          newErrors[field.name] = `请填写${field.label}`
        }
      }
    })

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    try {
      setLocalSubmitting(true)
      const res = await onSubmit(formData as T)
      // 若 onSubmit 显式返回 false，说明业务校验失败或后端报错，坚决不关闭弹窗
      if (res === false) {
        return
      }
      onOpenChange(false)
    } catch (err) {
      console.error('表单提交失败:', err)
      // 提交异常时绝对不关闭弹窗，保留输入以便用户调整
    } finally {
      setLocalSubmitting(false)
    }
  }

  const submitting = isSubmitting || localSubmitting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn('sm:max-w-lg', widthClass)}>
        <form onSubmit={handleSubmit} className='space-y-4' autoComplete='off'>
          {/* 阻止浏览器密码管理器自动劫持填充运营后台弹窗 */}
          <input type='text' name='fake_username_remember' style={{ display: 'none' }} tabIndex={-1} autoComplete='off' />
          <input type='password' name='fake_password_remember' style={{ display: 'none' }} tabIndex={-1} autoComplete='new-password' />

          <DialogHeader>
            <DialogTitle className='text-lg font-semibold text-foreground'>{title}</DialogTitle>
            {description && (
              <DialogDescription className='text-xs text-muted-foreground'>
                {description}
              </DialogDescription>
            )}
          </DialogHeader>

          {/* Form Fields Grid */}
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 py-2 max-h-[65vh] overflow-y-auto px-1'>
            {fields.map((field) => {
              if (field.visible && !field.visible(formData as T)) {
                return null
              }

              const value = formData[field.name]
              const hasError = Boolean(errors[field.name])
              const spanClass = field.span === 1 ? 'col-span-1' : 'col-span-1 sm:col-span-2'

              return (
                <div key={field.name} className={cn('flex flex-col gap-1.5', spanClass)}>
                  <div className='flex items-center justify-between'>
                    <Label htmlFor={field.name} className='text-xs font-medium text-foreground'>
                      {field.label}
                      {field.required && <span className='text-destructive ml-0.5'>*</span>}
                    </Label>
                  </div>

                  {/* Render based on field type */}
                  {field.type === 'text' && (
                    <Input
                      id={field.name}
                      name={field.name}
                      value={value ?? ''}
                      onChange={(e) => setFieldValue(field.name, e.target.value)}
                      placeholder={field.placeholder || `请输入${field.label}`}
                      disabled={field.disabled || submitting}
                      autoComplete='off'
                      className={cn('h-9 text-sm', hasError && 'border-destructive ring-destructive/20')}
                    />
                  )}

                  {field.type === 'password' && (
                    <div className='relative'>
                      <Input
                        id={field.name}
                        name={field.name}
                        type={showPasswordMap[field.name] ? 'text' : 'password'}
                        value={value ?? ''}
                        onChange={(e) => setFieldValue(field.name, e.target.value)}
                        placeholder={field.placeholder || `请输入${field.label}`}
                        disabled={field.disabled || submitting}
                        autoComplete='new-password'
                        className={cn('h-9 pr-9 text-sm', hasError && 'border-destructive ring-destructive/20')}
                      />
                      <button
                        type='button'
                        tabIndex={-1}
                        onClick={() => togglePasswordVisibility(field.name)}
                        className='absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground'
                      >
                        {showPasswordMap[field.name] ? (
                          <EyeOff className='size-4' />
                        ) : (
                          <Eye className='size-4' />
                        )}
                      </button>
                    </div>
                  )}

                  {field.type === 'textarea' && (
                    <Textarea
                      id={field.name}
                      name={field.name}
                      value={value ?? ''}
                      onChange={(e) => setFieldValue(field.name, e.target.value)}
                      placeholder={field.placeholder || `请输入${field.label}`}
                      disabled={field.disabled || submitting}
                      rows={3}
                      className={cn('resize-none text-sm', hasError && 'border-destructive ring-destructive/20')}
                    />
                  )}

                  {field.type === 'number' && (
                    <Input
                      id={field.name}
                      name={field.name}
                      type='number'
                      value={value ?? ''}
                      onChange={(e) => setFieldValue(field.name, Number(e.target.value))}
                      placeholder={field.placeholder || `请输入${field.label}`}
                      disabled={field.disabled || submitting}
                      className={cn('h-9 text-sm', hasError && 'border-destructive ring-destructive/20')}
                    />
                  )}

                  {field.type === 'select' && (
                    <Select
                      value={value !== undefined ? String(value) : undefined}
                      onValueChange={(val) => setFieldValue(field.name, val)}
                      disabled={field.disabled || submitting}
                    >
                      <SelectTrigger
                        id={field.name}
                        className={cn('h-9 w-full text-sm', hasError && 'border-destructive ring-destructive/20')}
                      >
                        <SelectValue placeholder={field.placeholder || `请选择${field.label}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((opt) => (
                          <SelectItem
                            key={String(opt.value)}
                            value={String(opt.value)}
                            className='text-sm'
                          >
                            <div className='flex flex-col'>
                              <span>{opt.label}</span>
                              {opt.description && (
                                <span className='text-[11px] text-muted-foreground'>
                                  {opt.description}
                                </span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  {field.type === 'switch' && (
                    <div className='flex items-center justify-between rounded-lg border border-border/70 p-2.5 bg-muted/20'>
                      <div className='space-y-0.5'>
                        <span className='text-xs font-medium text-foreground'>
                          {Boolean(value) ? '已启用 / 显示' : '已停用 / 隐藏'}
                        </span>
                        {field.description && (
                          <p className='text-[11px] text-muted-foreground'>{field.description}</p>
                        )}
                      </div>
                      <Switch
                        checked={Boolean(value)}
                        onCheckedChange={(checked) => setFieldValue(field.name, checked)}
                        disabled={field.disabled || submitting}
                      />
                    </div>
                  )}

                  {field.type === 'radio' && (
                    <RadioGroup
                      value={String(value)}
                      onValueChange={(val) => setFieldValue(field.name, val)}
                      disabled={field.disabled || submitting}
                      className='flex flex-wrap gap-4 pt-1'
                    >
                      {field.options?.map((opt) => (
                        <div key={String(opt.value)} className='flex items-center space-x-2'>
                          <RadioGroupItem value={String(opt.value)} id={`${field.name}-${opt.value}`} />
                          <Label htmlFor={`${field.name}-${opt.value}`} className='text-xs font-normal cursor-pointer'>
                            {opt.label}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}

                  {field.type === 'custom' &&
                    field.renderCustom &&
                    field.renderCustom({
                      value,
                      onChange: (val) => setFieldValue(field.name, val),
                      formValues: formData as T,
                      setFieldValue,
                    })}

                  {/* Field description & Error message */}
                  {field.description && field.type !== 'switch' && (
                    <p className='text-[11px] text-muted-foreground'>{field.description}</p>
                  )}
                  {hasError && (
                    <p className='text-[11px] font-medium text-destructive'>{errors[field.name]}</p>
                  )}
                </div>
              )
            })}
          </div>

          <DialogFooter className='gap-2 sm:gap-0 pt-2'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              className='h-9 text-xs sm:text-sm'
            >
              {cancelText}
            </Button>
            <Button
              type='submit'
              disabled={submitting}
              className='h-9 text-xs sm:text-sm gap-1.5'
            >
              {submitting && <Loader2 className='size-3.5 animate-spin' />}
              {submitText}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
