import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FieldOptionItem } from '../types'

const optionSchema = z.object({
  label: z.string().min(1, '请输入选项显示文本 (Label)'),
  value: z.string().min(1, '请输入选项实际值 (Value)'),
  badgeColor: z.string(),
  sort: z.number().min(0, '排序值需大于等于0'),
  remark: z.string(),
  isDefault: z.boolean(),
  enabled: z.boolean(),
})

type OptionFormValues = z.infer<typeof optionSchema>

interface FieldItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  fieldName: string
  option?: FieldOptionItem | null
  currentCount: number
  onSubmit: (values: OptionFormValues) => void
}

export function FieldItemDialog({
  open,
  onOpenChange,
  fieldName,
  option,
  currentCount,
  onSubmit,
}: FieldItemDialogProps) {
  const form = useForm<OptionFormValues>({
    resolver: zodResolver(optionSchema),
    defaultValues: {
      label: '',
      value: '',
      badgeColor: 'blue',
      sort: 1,
      remark: '',
      isDefault: false,
      enabled: true,
    },
  })

  useEffect(() => {
    if (option) {
      form.reset({
        label: option.label,
        value: option.value,
        badgeColor: option.badgeColor || 'blue',
        sort: option.sort,
        remark: option.remark || '',
        isDefault: option.isDefault || false,
        enabled: option.enabled,
      })
    } else {
      form.reset({
        label: '',
        value: '',
        badgeColor: 'emerald',
        sort: currentCount + 1,
        remark: '',
        isDefault: false,
        enabled: true,
      })
    }
  }, [option, currentCount, form, open])

  const handleSubmit = (values: OptionFormValues) => {
    onSubmit(values)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[480px]'>
        <DialogHeader>
          <DialogTitle>
            {option ? '编辑字典项' : `向「${fieldName}」添加选项`}
          </DialogTitle>
          <DialogDescription>
            配置选项的显示文本、提交值、色彩标识及默认状态。
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='label'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>显示文本 (Label)</FormLabel>
                    <FormControl>
                      <Input placeholder='例如 丰田世纪 SUV' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='value'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>存储值 (Value)</FormLabel>
                    <FormControl>
                      <Input placeholder='例如 century_suv' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='badgeColor'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>色彩标识</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='选择色彩' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='emerald'>绿色 (Emerald 翡翠)</SelectItem>
                        <SelectItem value='blue'>蓝色 (Blue 商务)</SelectItem>
                        <SelectItem value='purple'>紫色 (Purple 尊贵)</SelectItem>
                        <SelectItem value='amber'>琥珀色 (Amber 预警)</SelectItem>
                        <SelectItem value='rose'>玫瑰红 (Rose 重点)</SelectItem>
                        <SelectItem value='sky'>天蓝 (Sky 纯净)</SelectItem>
                        <SelectItem value='slate'>深灰 (Slate 沉稳)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='sort'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>排序权重</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        placeholder='1'
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name='remark'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>业务补充说明</FormLabel>
                  <FormControl>
                    <Input placeholder='例如 适用4人及行李载客说明...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='grid grid-cols-2 gap-4 rounded-lg border p-3'>
              <div className='flex items-center justify-between'>
                <div className='text-xs font-medium'>设为默认项</div>
                <FormField
                  control={form.control}
                  name='isDefault'
                  render={({ field }) => (
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  )}
                />
              </div>

              <div className='flex items-center justify-between'>
                <div className='text-xs font-medium'>启用状态</div>
                <FormField
                  control={form.control}
                  name='enabled'
                  render={({ field }) => (
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  )}
                />
              </div>
            </div>

            <DialogFooter className='pt-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button type='submit'>
                {option ? '保存修改' : '确认添加'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
