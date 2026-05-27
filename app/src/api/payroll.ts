import { apiFetch } from './client'

export async function fetchPayroll(month: string, year: string) {
  const response = await apiFetch(`/payroll?month=${month}&year=${year}`)
  
  if (!response.ok) {
    throw new Error('Failed to fetch payroll data')
  }
  
  return response.json()
}

export async function generatePayroll(month: string, year: string) {
  const response = await apiFetch('/payroll/generate', {
    method: 'POST',
    body: JSON.stringify({ month, year }),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to generate payroll')
  }
  
  return response.json()
}

export async function updatePayrollStatus(ids: string[], status: string) {
  const response = await apiFetch('/payroll/status', {
    method: 'PATCH',
    body: JSON.stringify({ ids, status }),
  })
  
  if (!response.ok) {
    throw new Error('Failed to update payroll status')
  }
  
  return response.json()
}
