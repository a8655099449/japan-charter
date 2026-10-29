import { createFileRoute } from '@tanstack/react-router'
import { BillingManagement } from '@/features/billing'

export const Route = createFileRoute('/_authenticated/billing')({
  component: BillingManagement,
})
