import { createFileRoute } from '@tanstack/react-router'
import { FieldsManagement } from '@/features/menu-management/fields'

export const Route = createFileRoute('/_authenticated/menu-management/fields')({
  component: FieldsManagement,
})
