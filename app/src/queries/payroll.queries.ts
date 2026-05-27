import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchPayroll, generatePayroll, updatePayrollStatus } from '../api/payroll'

export const payrollKeys = {
  all: ['payroll'] as const,
  month: (month: string, year: string) => [...payrollKeys.all, month, year] as const,
}

export const usePayroll = (month: string, year: string) => {
  return useQuery({
    queryKey: payrollKeys.month(month, year),
    queryFn: () => fetchPayroll(month, year),
    enabled: !!month && !!year,
    staleTime: 1000 * 60 * 5, // Data is considered fresh for 5 minutes
    gcTime: 1000 * 60 * 30,  // Keep data in cache for 30 minutes
  })
}

export const useGeneratePayroll = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ month, year }: { month: string, year: string }) => generatePayroll(month, year),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all })
    },
  })
}

export const useUpdatePayrollStatus = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[], status: string }) => updatePayrollStatus(ids, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: payrollKeys.all })
    },
  })
}
