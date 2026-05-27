import { apiFetch } from './client'

export interface AttendanceRecord {
  id: number
  employeeId: number
  date: string
  status: string
  checkIn?: string
  checkOut?: string
}

export interface UnifiedAttendanceResponse {
  records: any[]
  summary: AttendancePageStats
}

export interface AttendancePageStats {
  currentMonth: {
    avg: number
    totalLeaves: number
    leavePeople: number
    lateEntries: number
  }
  prevMonth: {
    avg: number
    lateEntries: number
  }
  year: {
    perfectMonths: number
  }
}

export async function fetchAttendance(
  month: string, 
  year: string, 
  filters: { department?: string, search?: string } = {}
): Promise<UnifiedAttendanceResponse> {
  const params = new URLSearchParams({ month, year })
  if (filters.department && filters.department !== 'All') params.append('department', filters.department)
  if (filters.search) params.append('search', filters.search)
  
  const response = await apiFetch(`/attendance?${params.toString()}`)
  
  if (!response.ok) {
    throw new Error('Failed to fetch attendance')
  }
  
  return response.json()
}

export async function updateAttendance(employeeId: number, date: string, status: string, checkIn?: string, checkOut?: string): Promise<AttendanceRecord> {
  const response = await apiFetch('/attendance', {
    method: 'POST',
    body: JSON.stringify({ employeeId, date, status, checkIn, checkOut }),
  })
  
  if (!response.ok) {
    throw new Error('Failed to update attendance')
  }
  
  return response.json()
}

export async function updateAttendanceBulk(date: string, records: Record<string, { status: string, checkIn?: string, checkOut?: string }>): Promise<{ success: boolean, count: number }> {
  const response = await apiFetch('/attendance/bulk', {
    method: 'POST',
    body: JSON.stringify({ date, records }),
  })
  
  if (!response.ok) {
    throw new Error('Failed to update bulk attendance')
  }
  
  return response.json()
}

export async function fetchAttendanceSummary(employeeId: string, year: string, month?: string): Promise<{ leavesTaken: number, totalAllowed: number, remaining: number, monthlyPercentage?: number, monthlyPresent?: number, monthlyWorking?: number }> {
  const url = `/attendance/summary/${employeeId}/${year}${month ? `?month=${month}` : ''}`
  const response = await apiFetch(url)
  
  if (!response.ok) {
    throw new Error('Failed to fetch attendance summary')
  }
  
  return response.json()
}

export async function fetchPerfectMonthsCount(year: string): Promise<{ count: number }> {
  const response = await apiFetch(`/attendance/perfect-months-count?year=${year}`)
  
  if (!response.ok) {
    throw new Error('Failed to fetch perfect months count')
  }
  
  return response.json()
}
