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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FieldDefinition } from '../types'

const fieldSchema = z.object({
  name: z.string().min(2, '请输入字段字典名称'),
  code: z.string().min(2, '请输入唯一英文编码 (如 vehicle_models)'),
  category: z.enum(['charter', 'driver', 'finance', 'system']),
  type: z.enum(['select', 'radio', 'tag', 'text', 'number']),
  description: z.string().min(4, '请输入字段用途说明'),
})

type FieldFormValues = z.infer<typeof fieldSchema>

interface FieldFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  field?: FieldDefinition | null
  onSubmit: (values: FieldFormValues) => void
}

export function FieldFormDialog({
  open,
  onOpenChange,
  field,
  onSubmit,
}: FieldFormDialogProps) {
  const form = useForm<FieldFormValues>({
    resolver: zodResolver(fieldSchema),
    defaultValues: {
      name: '',
      code: '',
      category: 'charter',
      type: 'select',
      description: '',
    },
  })

  useEffect(() => {
    if (field) {
      form.reset({
        name: field.name,
        code: field.code,
        category: field.category,
        type: field.type,
        description: field.description,
      })
    } else {
      form.reset({
        name: '',
        code: '',
        category: 'charter',
        type: 'select',
        description: '',
      })
    }
  }, [field, form, open])

  const handleSubmit = (values: FieldFormValues) => {
    onSubmit(values)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>
            {field ? '编辑数据字典字段' : '新建数据字典字段'}
          </DialogTitle>
          <DialogDescription>
            定义业务属性元数据、控件表现形式与所属业务域。
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='name'
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel>字典名称</FormLabel>
                    <FormControl>
                      <Input placeholder='例如 司导资质认证字典' {...f} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='code'
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel>字典编码 (Code)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='例如 driver_cert_types'
                        disabled={Boolean(field && field.isSystem)}
                        {...f}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='category'
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel>所属业务分类</FormLabel>
                    <Select onValueChange={f.onChange} defaultValue={f.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='选择分类' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='charter'>包车与运力</SelectItem>
                        <SelectItem value='driver'>司导人才</SelectItem>
                        <SelectItem value='finance'>跨境资金</SelectItem>
                        <SelectItem value='system'>系统通用</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='type'
                render={({ field: f }) => (
                  <FormItem>
                    <FormLabel>控件展示类型</FormLabel>
                    <Select onValueChange={f.onChange} defaultValue={f.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='选择类型' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='select'>下拉单选 (Select)</SelectItem>
                        <SelectItem value='radio'>单选框组 (Radio)</SelectItem>
                        <SelectItem value='tag'>多选标签 (Tag Multi)</SelectItem>
                        <SelectItem value='text'>普通文本 (Text)</SelectItem>
                        <SelectItem value='number'>数值范围 (Number)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name='description'
              render={({ field: f }) => (
                <FormItem>
                  <FormLabel>字段业务说明</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder='说明该字段在订单、司机或结算环节的应用规则...'
                      {...f}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className='pt-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button type='submit'>
                {field ? '保存更新' : '确认创建'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
