export interface LateEntry {
  id: string
  name: string
  avatar: string
  color: string
  department: string
  time: string
  status: string
  reason: string
}

export interface Activity {
  id: string
  time: string
  text: string
  detail?: string
}

export interface PayrollInfo {
  title: string
  subtitle: string
  progress: number
  dueDate: string
}

export interface DashboardStats {
  totalEmployees: { value: number; trend: string }
  presentToday: { value: number; sub: string }
  onLeave: { value: number; sub: string }
  payrollDue: { value: string; sub: string }
  payroll: PayrollInfo
}
