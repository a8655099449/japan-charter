export type UserRole =
  | 'super_admin'
  | 'dispatch_manager'
  | 'fleet_coordinator'
  | 'concierge_service'
  | 'finance_auditor'
  | 'driver_lead'

export type UserStatus = 'active' | 'inactive' | 'pending'

export interface UserItem {
  id: string
  username: string
  name: string
  phone: string
  email: string
  role: UserRole
  roleName: string
  department: string
  status: UserStatus
  avatar?: string
  lastLoginAt: string
  createdAt: string
  driverLicenseCertified?: boolean
}
