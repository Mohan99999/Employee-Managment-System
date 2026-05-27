export type EmployeeStatus = 'active' | 'resigned'

export interface Employee {
  id: string
  name: string
  email: string
  phone?: string
  department: string
  role: string
  salary: string
  status: EmployeeStatus | string
  joined: string
  avatar: string
  joiningDate?: string
  color: string
}

export interface EmployeeMock {
  id: string
  employeeId: string
  name: string
  avatar: string
  color: string
  role: string
  department: string
  salary: string
  status: 'Active' | 'Resigned'
  joined: string
  email: string
  phone: string
  manager: string
  reports: number
  attendance: number
  leavesTaken: number
  totalLeaves: number
  compensation: {
    basic: string
    hra: string
    allowances: string
  }
  recentActivity: {
    date: string
    text: string
  }[]
}

export type EmployeeFilters = {
  department?: string
  status?: string
  view?: EmployeeViewMode
  search?: string
  page?: number
  limit?: number
  action?: string
}

export type EmployeeViewMode = 'table' | 'cards'
