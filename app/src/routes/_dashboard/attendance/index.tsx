import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useMemo } from 'react'
import { AttendanceFilters } from '../../../components/attendance/AttendanceFilters'
import { AttendanceTable } from '../../../components/attendance/AttendanceTable'
import { AttendanceStats } from '../../../components/attendance/AttendanceStats'
import { EditLogsModal } from '../../../components/attendance/EditLogsModal'
import { MarkTodayModal } from '../../../components/attendance/MarkTodayModal'
import dayjs from 'dayjs'
import { toast } from 'sonner'

import { useDebounce } from '../../../hooks/useDebounce'
import { useEmployees } from '../../../queries/employees.queries'
import { useAttendance, useUpdateAttendance, useUpdateAttendanceBulk } from '../../../queries/attendance.queries'

export const Route = createFileRoute('/_dashboard/attendance/')({
  validateSearch: (search: Record<string, unknown>): { search?: string, department?: string, month?: string, year?: string, page?: number, limit?: number } => {
    return {
      search: search.search as string | undefined,
      department: search.department as string | undefined,
      month: search.month as string | undefined,
      year: search.year as string | undefined,
      page: search.page ? Number(search.page) : 1,
      limit: search.limit ? Number(search.limit) : 10
    }
  },
  component: AttendancePage,
  head: () => ({
    meta: [
      { title: 'Attendance | EMS Admin' },
    ],
    link: [
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Outfit:wght@400;500;700;900&display=swap' }
    ]
  }),
})

function AttendancePage() {
  const navigate = Route.useNavigate()

  const d = new Date()
  const currentMonth = String(d.getMonth() + 1).padStart(2, '0')
  const currentYear = d.getFullYear().toString()

  const {
    search: searchParam = '',
    department: deptFilter = 'All',
    month: monthParam = currentMonth,
    year: yearParam = currentYear,
    page: pageParam = 1,
    limit: limitParam = 10
  } = Route.useSearch()
  const [searchQuery, setSearchQuery] = useState(searchParam)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEmpId, setEditingEmpId] = useState<string | null>(null)
  const [editingDay, setEditingDay] = useState<number | null>(null)
  const [modalStatus, setModalStatus] = useState('P')
  const [modalCheckIn, setModalCheckIn] = useState('09:00')

  useEffect(() => {
    setSearchQuery(searchParam)
  }, [searchParam])

  const debouncedSearch = useDebounce(searchQuery, 300)

  useEffect(() => {
    if (debouncedSearch !== searchParam) {
      navigate({ search: (old: any) => ({ ...old, search: debouncedSearch || undefined }) })
    }
  }, [debouncedSearch, searchParam, navigate])

  const { data, isLoading: isLoadingEmps } = useEmployees({
    search: searchParam,
    department: deptFilter,
    page: pageParam,
    limit: limitParam
  })
  const employeesList = (data as any)?.employees || []
  const totalEmployees = (data as any)?.total || 0

  const setDeptFilter = (dept: string) => {
    navigate({ search: (old: any) => ({ ...old, department: dept === 'All' ? undefined : dept }) })
  }

  const clearFilters = () => {
    setSearchQuery('')
    navigate({ search: (old: any) => ({ ...old, search: undefined, department: undefined, page: undefined, limit: undefined }) })
  }

  const daysInMonth = new Date(parseInt(yearParam), parseInt(monthParam), 0).getDate()
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  const dayNames = days.map(day => {
    const date = new Date(parseInt(yearParam), parseInt(monthParam) - 1, day)
    const dayOfWeek = date.getDay()
    const names = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
    return names[dayOfWeek]
  })

  const goToPreviousMonth = () => {
    let m = parseInt(monthParam) - 1
    let y = parseInt(yearParam)
    if (m < 1) {
      m = 12
      y -= 1
    }
    navigate({ search: (old: any) => ({ ...old, month: m.toString(), year: y.toString() }) })
  }

  const goToNextMonth = () => {
    let m = parseInt(monthParam) + 1
    let y = parseInt(yearParam)
    if (m > 12) {
      m = 1
      y += 1
    }
    navigate({ search: (old: any) => ({ ...old, month: m.toString(), year: y.toString() }) })
  }

  const getMonthName = (m: string) => {
    const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    return names[parseInt(m) - 1]
  }

  // Initial state logic moved into a function
  const getInitialStatus = (empId: string, day: number) => {
    const cellDate = dayjs(`${yearParam}-${monthParam.padStart(2, '0')}-${day.toString().padStart(2, '0')}`)
    const emp = employeesList.find((e: any) => e.id.toString() === empId.toString())

    if (emp) {
      const joinDateStr = emp.joiningDate || emp.createdAt
      if (joinDateStr && cellDate.isBefore(dayjs(joinDateStr), 'day')) {
        return 'NJ'
      }
    }

    const isWeekend = dayNames[day - 1] === 'S'
    if (isWeekend) return 'W'
    return ''
  }

  const isCellDisabled = (empId: string, day: number) => {
    const cellDate = dayjs(`${yearParam}-${monthParam.padStart(2, '0')}-${day.toString().padStart(2, '0')}`)
    const isFuture = cellDate.isAfter(dayjs(), 'day')
    const isWeekend = cellDate.day() === 0 || cellDate.day() === 6

    let isBeforeJoined = false
    const emp = employeesList.find((e: any) => e.id.toString() === empId.toString())
    if (emp) {
      const joinDateStr = emp.joiningDate || emp.createdAt
      if (joinDateStr) {
        isBeforeJoined = cellDate.isBefore(dayjs(joinDateStr), 'day')
      }
    }

    return isFuture || isWeekend || isBeforeJoined
  }

  const prevMonth = parseInt(monthParam) === 1 ? '12' : (parseInt(monthParam) - 1).toString()

  const { data: attendanceData } = useAttendance(monthParam, yearParam, { search: searchParam, department: deptFilter })
  const attendanceRecords = (attendanceData as any)?.records || []
  const pageStats = (attendanceData as any)?.summary
  const { mutate: updateAttendance } = useUpdateAttendance()
  const { mutateAsync: updateAttendanceBulkAsync } = useUpdateAttendanceBulk()

  const [isMarkTodayOpen, setIsMarkTodayOpen] = useState(false)

  const isWeekendToday = dayjs().day() === 0 || dayjs().day() === 6

  const handleMarkTodayClick = () => {
    if (isWeekendToday) {
      toast.warning('Cannot mark attendance on weekends.')
      return
    }
    setIsMarkTodayOpen(true)
  }

  const attendanceMap = useMemo(() => {
    const map: Record<string, Record<number, any>> = {}
    if (attendanceRecords) {
      attendanceRecords.forEach((row: any) => {
        const empId = row.employeeId.toString()
        if (!map[empId]) map[empId] = {}

        // The data is now a map of day strings to status objects
        Object.entries(row.data || {}).forEach(([day, dayData]) => {
          map[empId][parseInt(day)] = dayData
        })
      })
    }
    return map
  }, [attendanceRecords])

  const getStatus = (empId: string, day: number) => {
    return attendanceMap[empId]?.[day]?.status || getInitialStatus(empId, day)
  }

  const getEmployeeSum = (empId: string) => {
    let presentCount = 0
    let totalWorkingDays = 0
    for (let day = 1; day <= daysInMonth; day++) {
      const status = getStatus(empId, day)
      if (status !== 'W' && status !== 'NJ') {
        totalWorkingDays++
        if (status === 'P' || status === 'L') presentCount++
        else if (status === 'H') presentCount += 0.5
      }
    }
    return `${Math.floor(presentCount)}/${totalWorkingDays}`
  }

  const getMonthlyLeavesUsed = (empId: string) => {
    let count = 0
    for (let day = 1; day <= daysInMonth; day++) {
      const status = getStatus(empId, day)
      if (status === 'L') count += 1
      if (status === 'H') count += 0.5
    }
    return count
  }

  const handleCellClick = (empId: string, day: number) => {
    const record = attendanceMap[empId]?.[day]
    const currentStatus = record?.status || getInitialStatus(empId, day)

    setEditingEmpId(empId)
    setEditingDay(day)
    setModalStatus(currentStatus)
    setModalCheckIn(record?.checkIn || '09:00')
    setIsModalOpen(true)
  }

  const handleSave = () => {
    if (!editingEmpId || !editingDay) return

    const date = `${yearParam}-${monthParam.padStart(2, '0')}-${editingDay.toString().padStart(2, '0')}`
    updateAttendance({
      employeeId: parseInt(editingEmpId),
      date,
      status: modalStatus,
      checkIn: modalStatus === 'P' ? modalCheckIn : undefined
    })
    setIsModalOpen(false)
  }

  const handleMarkTodaySave = async (date: string, data: Record<string, { status: string, checkIn?: string }>) => {
    try {
      await updateAttendanceBulkAsync({ date, records: data })
    } catch (error) {
      console.error('Failed to update bulk attendance', error)
      toast.error('Failed to save attendance')
    }
    setIsMarkTodayOpen(false)
  }

  const handleExportCSV = () => {
    const confirmExport = window.confirm(`Are you sure you want to export the attendance data for ${getMonthName(monthParam)} ${yearParam}?`)
    if (!confirmExport) return

    const daysCount = new Date(parseInt(yearParam), parseInt(monthParam), 0).getDate()
    const headers = ['Employee Name', ...Array.from({ length: daysCount }, (_, i) => (i + 1).toString())].join(',')

    const rows = employeesList.map((emp: any) => {
      const rowData = [emp.name]
      for (let day = 1; day <= daysCount; day++) {
        const record = attendanceMap[emp.id]?.[day]
        const status = record?.status || getInitialStatus(emp.id, day)
        rowData.push(status)
      }
      return rowData.map(val => `"${val}"`).join(',')
    }).join('\n')

    const csvContent = `${headers}\n${rows}`

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `attendance_${monthParam}_${yearParam}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'P': return 'bg-[#ddead1] text-[#87ab69]'
      case 'A': return 'bg-[#FEE2E2] text-[#D95F5F]'
      case 'L': return 'bg-[#FEF3C7] text-[#D9A441]'
      case 'H': return 'bg-[#E0F2FE] text-[#0284C7]'
      case 'W': return 'bg-[#F1F5F9] text-[#64748B]'
      case 'NJ': return 'bg-[#F1F5F9] text-[#94A3B8]'
      default: return 'bg-transparent'
    }
  }

  const getStatusText = (status: string) => {
    if (status === 'NJ') return '✖'
    return status
  }

  return (
    <main className="flex-1 flex flex-col p-4 gap-2 overflow-hidden bg-[#f2f6ee]">
      <AttendanceStats
        currentAvg={pageStats?.currentMonth?.avg || 0}
        diff={(pageStats?.currentMonth?.avg || 0) - (pageStats?.prevMonth?.avg || 0)}
        prevMonthName={getMonthName(prevMonth)}
        totalLeaves={pageStats?.currentMonth?.totalLeaves || 0}
        leavePeople={pageStats?.currentMonth?.leavePeople || 0}
        perfectMonths={pageStats?.year?.perfectMonths || 0}
        lateEntries={pageStats?.currentMonth?.lateEntries || 0}
        lateDiff={(pageStats?.currentMonth?.lateEntries || 0) - (pageStats?.prevMonth?.lateEntries || 0)}
      />

      <AttendanceFilters
        monthName={getMonthName(monthParam)}
        year={yearParam}
        deptFilter={deptFilter}
        searchQuery={searchQuery}
        onPreviousMonth={goToPreviousMonth}
        onNextMonth={goToNextMonth}
        onDeptChange={setDeptFilter}
        onSearchChange={setSearchQuery}
        onExport={handleExportCSV}
        onMarkToday={handleMarkTodayClick}
      />

      <AttendanceTable
        employeesList={employeesList}
        days={days}
        dayNames={dayNames}
        getStatus={getStatus}
        getStatusColor={getStatusColor}
        getStatusText={getStatusText}
        getEmployeeSum={getEmployeeSum}
        onCellClick={handleCellClick}
        onClearFilters={clearFilters}
        isCellDisabled={isCellDisabled}
        isLoading={isLoadingEmps}
        month={monthParam}
        year={yearParam}
        page={pageParam}
        limit={limitParam}
        total={totalEmployees}
        onPageChange={(newPage) => navigate({ search: (old: any) => ({ ...old, page: newPage }) })}
        onLimitChange={(newLimit) => navigate({ search: (old: any) => ({ ...old, limit: newLimit, page: 1 }) })}
      />

      <EditLogsModal
        isOpen={isModalOpen}
        modalStatus={modalStatus}
        modalCheckIn={modalCheckIn}
        setModalStatus={setModalStatus}
        setModalCheckIn={setModalCheckIn}
        onCancel={() => setIsModalOpen(false)}
        onSave={handleSave}
        isLeaveDisabled={editingEmpId ? getMonthlyLeavesUsed(editingEmpId) >= 2 && modalStatus !== 'L' : false}
        isAbsentDisabled={editingEmpId ? getMonthlyLeavesUsed(editingEmpId) < 2 && modalStatus !== 'A' : false}
      />

      <MarkTodayModal
        isOpen={isMarkTodayOpen}
        onCancel={() => setIsMarkTodayOpen(false)}
        onSave={handleMarkTodaySave}
      />
    </main>
  )
}
