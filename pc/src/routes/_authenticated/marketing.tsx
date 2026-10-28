import { createFileRoute } from '@tanstack/react-router'
import { MarketingManagement } from '@/features/marketing'

export const Route = createFileRoute('/_authenticated/marketing')({
  component: MarketingManagement,
})
