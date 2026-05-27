import type { LateEntry, Activity, DashboardStats } from '../types/dashboard.types'

export const lateEntries: LateEntry[] = [
  { id: '1', name: 'Ravi Mehta', avatar: 'RM', color: '#FFF176', department: 'ENGINEERING', time: '10:42 AM', status: '+1h 12m', reason: 'Traffic congestion' },
  { id: '2', name: 'Sana Khan', avatar: 'SK', color: '#81D4FA', department: 'DESIGN', time: '10:18 AM', status: '+48m', reason: 'Medical appointment' },
  { id: '3', name: 'Jay Patel', avatar: 'JP', color: '#A5D6A7', department: 'SALES', time: '09:55 AM', status: '+25m', reason: 'Client call' },
  { id: '4', name: 'Neha Verma', avatar: 'NV', color: '#FFB7B2', department: 'HR', time: '09:48 AM', status: '+18m', reason: 'Metro delay' },
]

export const activities: Activity[] = [
  { id: '1', time: '9:42', text: 'Offer letter sent to', detail: 'Priya N.' },
  { id: '2', time: '9:14', text: 'Profile updated', detail: 'Ravi M. salary' },
  { id: '3', time: '8:30', text: 'Leave approved 3 days', detail: 'Sana K.' },
  { id: '4', time: 'Yesterday', text: 'September payslips', detail: '47 generated' },
]

export const stats: DashboardStats = {
  totalEmployees: { value: 47, trend: '↑ 2 this month' },
  presentToday: { value: 38, sub: '81% · 4 late' },
  onLeave: { value: 5, sub: '2 sick · 3 PTO' },
  payrollDue: { value: '₹4.2L', sub: 'in 6 days' },
  payroll: {
    title: 'Payroll · October',
    subtitle: '47 slips · ₹4,21,800 gross',
    progress: 75,
    dueDate: 'Run by Oct 30 · 6 days left'
  }
}
