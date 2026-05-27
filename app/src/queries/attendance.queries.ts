import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchAttendance, updateAttendance, updateAttendanceBulk, fetchAttendanceSummary, fetchPerfectMonthsCount } from '../api/attendance'

export const attendanceKeys = {
  all: ['attendance'] as const,
  list: (month: string, year: string, filters: { department?: string, search?: string }) => 
    [...attendanceKeys.all, { month, year, ...filters }] as const,
}

export function useAttendance(month: string, year: string, filters: { department?: string, search?: string } = {}, options?: any) {
  return useQuery({
    queryKey: attendanceKeys.list(month, year, filters),
    queryFn: () => fetchAttendance(month, year, filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    ...options
  })
}

export function useUpdateAttendance() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ employeeId, date, status, checkIn, checkOut }: { employeeId: number, date: string, status: string, checkIn?: string, checkOut?: string }) => 
      updateAttendance(employeeId, date, status, checkIn, checkOut),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
    }
  })
}

export function useUpdateAttendanceBulk() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ date, records }: { date: string, records: Record<string, { status: string, checkIn?: string, checkOut?: string }> }) => 
      updateAttendanceBulk(date, records),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
    }
  })
}

export function useAttendanceSummary(employeeId: string, year: string, month?: string) {
  return useQuery({
    queryKey: [...attendanceKeys.all, 'summary', employeeId, year, month],
    queryFn: () => fetchAttendanceSummary(employeeId, year, month),
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  })
}

export function usePerfectMonthsCount(year: string) {
  return useQuery({
    queryKey: [...attendanceKeys.all, 'perfect-months', year],
    queryFn: () => fetchPerfectMonthsCount(year),
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  })
}
