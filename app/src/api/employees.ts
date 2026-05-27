import { apiFetch } from './client'
import type { Employee, EmployeeFilters } from '../types/employee.types'

export interface EmployeeApiResponse {
  success: boolean
  employees: any[]
  total: number
}

export interface CreateEmployeePayload {
  name: string
  email: string
  phone?: string
  department: string
  role: string
  salary?: number
  status?: 'active' | 'resigned'
  joiningDate?: string
}

export async function fetchEmployees(filters: EmployeeFilters = {}): Promise<{ employees: Employee[], total: number, statusCounts?: Record<string, number> }> {
  const params = new URLSearchParams()
  if (filters.department && filters.department !== 'All') {
    params.append('department', filters.department)
  }
  if (filters.status && filters.status !== 'All') {
    params.append('status', filters.status.toLowerCase().replace(' ', ''))
  }
  if (filters.search) {
    params.append('search', filters.search)
  }
  if (filters.page) {
    params.append('page', filters.page.toString())
  }
  if (filters.limit) {
    params.append('limit', filters.limit.toString())
  }

  const query = params.toString()
  const response = await apiFetch(`/employees${query ? `?${query}` : ''}`)

  if (response.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    throw new Error('Unauthorized')
  }

  const data: EmployeeApiResponse = await response.json()

  if (!response.ok || !data.success) {
    throw new Error('Failed to fetch employees')
  }

  return {
    employees: data.employees.map((emp: any) => ({
      ...emp,
      id: emp.id.toString(),
      joined: emp.joiningDate ? emp.joiningDate : (emp.createdAt ? new Date(emp.createdAt).toLocaleDateString() : 'N/A'),
      avatar: emp.name ? emp.name.charAt(0).toUpperCase() : '?',
      color: '#A5D6A7',
      role: emp.role || 'N/A',
      department: emp.department || 'N/A',
      salary: emp.salary ? `₹${emp.salary.toLocaleString('en-IN')}` : 'N/A',
    })),
    total: data.total || 0,
    statusCounts: (data as any).statusCounts
  }
}

export async function createEmployee(payload: CreateEmployeePayload): Promise<void> {
  const response = await apiFetch('/employees', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to add employee')
  }
}

export async function deleteEmployee(id: string): Promise<void> {
  const response = await apiFetch(`/employees/${id}`, {
    method: 'DELETE',
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to delete employee')
  }
}

export async function fetchEmployee(id: string): Promise<Employee> {
  const response = await apiFetch(`/employees/${id}`)

  if (response.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    throw new Error('Unauthorized')
  }

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch employee')
  }

  const emp = data.employee
  return {
    ...emp,
    id: emp.id.toString(),
    joined: emp.joiningDate ? emp.joiningDate : (emp.createdAt ? new Date(emp.createdAt).toLocaleDateString() : 'N/A'),
    avatar: emp.name ? emp.name.charAt(0).toUpperCase() : '?',
    color: '#A5D6A7',
    role: emp.role || 'N/A',
    department: emp.department || 'N/A',
    salary: emp.salary ? `₹${emp.salary.toLocaleString('en-IN')}` : 'N/A',
  }
}

export async function updateEmployee(id: string, payload: Partial<CreateEmployeePayload>): Promise<void> {
  const response = await apiFetch(`/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to update employee')
  }
}
