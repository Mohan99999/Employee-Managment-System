import { useState, useEffect, useMemo } from "react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Avatar, AvatarFallback } from "../ui/avatar"
import { useEmployees } from "../../queries/employees.queries"
import { useAttendance } from "../../queries/attendance.queries"
import dayjs from "dayjs"
import { toast } from "sonner"

interface MarkTodayModalProps {
  isOpen: boolean
  onCancel: () => void
  onSave: (date: string, data: Record<string, { status: string, checkIn?: string }>) => void
}

export function MarkTodayModal({
  isOpen,
  onCancel,
  onSave
}: MarkTodayModalProps) {
  const [attendanceData, setAttendanceData] = useState<Record<string, { status: string, checkIn?: string }>>({})
  const [selectedDate] = useState(() => {
    const d = new Date()
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  })

  const isWeekend = dayjs(selectedDate).day() === 0 || dayjs(selectedDate).day() === 6

  // Fetch all employees (without pagination/filters)
  const { data: allEmpsData } = useEmployees({ limit: 1000 }, { enabled: isOpen })
  const employeesList = (allEmpsData as any)?.employees || []

  // Extract year and month from selected date
  const dateParts = selectedDate.split('-')
  const yearStr = dateParts[0]
  const monthStr = dateParts[1]

  // Fetch unfiltered attendance records for that month
  const { data: attendanceDataResponse } = useAttendance(monthStr, yearStr, {}, { enabled: isOpen })
  const attendanceRecords = (attendanceDataResponse as any)?.records || []

  // Calculate days in the month and weekend info
  const daysInMonth = new Date(parseInt(yearStr), parseInt(monthStr), 0).getDate()
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const dayNames = days.map(day => {
    const date = new Date(parseInt(yearStr), parseInt(monthStr) - 1, day)
    const dayOfWeek = date.getDay()
    const names = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
    return names[dayOfWeek]
  })

  const getInitialStatus = (_empId: string, day: number) => {
    const isWeekendDay = dayNames[day - 1] === 'S'
    if (isWeekendDay) return 'W'
    return ''
  }

  const attendanceMap = useMemo(() => {
    const map: Record<string, Record<number, any>> = {}
    if (attendanceRecords) {
      attendanceRecords.forEach((row: any) => {
        const empId = row.employeeId.toString()
        if (!map[empId]) map[empId] = {}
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

  const getMonthlyLeavesUsed = (empId: string) => {
    let count = 0
    for (let day = 1; day <= daysInMonth; day++) {
      const status = getStatus(empId, day)
      if (status === 'L') count += 1
      if (status === 'H') count += 0.5
    }
    return count
  }

  useEffect(() => {
    if (!isOpen || employeesList.length === 0) return

    const newData: Record<string, { status: string, checkIn?: string }> = {}
    employeesList.forEach((emp: any) => {
      // Find today's record specifically
      const record = attendanceRecords.find((r: any) => r.employeeId.toString() === emp.id.toString())
      // Check if there is data for the specifically selected day (e.g. 19)
      const dayNum = parseInt(dateParts[2])
      const dayData = record?.data?.[dayNum]
      
      if (dayData) {
        newData[emp.id.toString()] = {
          status: dayData.status,
          checkIn: dayData.checkIn
        }
      }
    })
    setAttendanceData(newData)
  }, [selectedDate, attendanceRecords, isOpen, employeesList])

  if (!isOpen) return null

  const getStatusName = (status: string) => {
    switch(status) {
      case 'P': return 'Present';
      case 'A': return 'Absent';
      case 'L': return 'on Leave';
      case 'H': return 'on Half-day';
      default: return status;
    }
  }

  const handleStatusChange = (empId: string, status: string, empName: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [empId]: {
        ...prev[empId],
        status,
        checkIn: status === 'P' ? (prev[empId]?.checkIn || '09:00') : undefined
      }
    }))
    toast.success(`Marked ${empName} as ${getStatusName(status)}`)
  }

  const handleTimeChange = (empId: string, checkIn: string, empName: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [empId]: {
        ...prev[empId],
        checkIn
      }
    }))
    toast.success(`Set check-in time for ${empName} to ${checkIn}`)
  }

  const handleSaveClick = () => {
    onSave(selectedDate, attendanceData)
    setAttendanceData({}) // Clear state after save
    toast.success('Attendance saved successfully')
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-100 font-outfit">
      <div className="bg-white border border-[#c7ddb5] rounded-2xl p-6 w-[580px] h-[80vh] flex flex-col shadow-xl select-none animate-in zoom-in-95 duration-200">
        <div className="mb-4 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-xl font-bold text-[#102015]">Mark Attendance</h2>
            <p className="text-[12px] font-bold text-[#64748B] uppercase tracking-wider mt-0.5">{dayjs(selectedDate).format('dddd, MMMM D, YYYY')}</p>
          </div>
        </div>
        
        {isWeekend && (
          <div className="text-[#D95F5F] text-[11px] font-bold mb-3 px-3 py-1.5 bg-red-50 border border-red-200 rounded-lg inline-block w-fit shrink-0">
            Cannot mark attendance on weekends.
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-hide">
          {isWeekend ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between border-b border-[#c7ddb5]/20 py-2.5 opacity-60">
                <div className="flex items-center gap-2.5 w-[180px]">
                  <div className="w-7 h-7 rounded-full bg-[#f1f5f9] animate-pulse shrink-0" />
                  <div className="h-4 w-28 bg-[#f1f5f9] rounded-md animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-8 h-8 rounded-lg bg-[#f1f5f9] animate-pulse" />
                  <div className="w-8 h-8 rounded-lg bg-[#f1f5f9] animate-pulse" />
                  <div className="w-8 h-8 rounded-lg bg-[#f1f5f9] animate-pulse" />
                  <div className="w-8 h-8 rounded-lg bg-[#f1f5f9] animate-pulse" />
                </div>
                <div className="w-[90px]">
                  <div className="h-8 w-full bg-[#f1f5f9] rounded-lg animate-pulse" />
                </div>
              </div>
            ))
          ) : (
            employeesList.map((emp: any) => {
              const currentStatus = attendanceData[emp.id.toString()]?.status || ""
              const currentCheckIn = attendanceData[emp.id.toString()]?.checkIn || "09:00"
              const leavesUsed = getMonthlyLeavesUsed(emp.id.toString())
              
              const isLeaveDisabled = leavesUsed >= 2 && currentStatus !== 'L'
              const isAbsentDisabled = leavesUsed < 2 && currentStatus !== 'A'
  
              const joinDateStr = emp.joiningDate || emp.createdAt
              const isBeforeJoined = joinDateStr ? dayjs(selectedDate).isBefore(dayjs(joinDateStr), 'day') : false
  
              const statuses = [
                { value: 'P', label: 'P' },
                { value: 'A', label: 'A', disabled: isAbsentDisabled },
                { value: 'L', label: 'L', disabled: isLeaveDisabled },
                { value: 'H', label: 'H' }
              ]
              
              return (
                <div key={emp.id} className="flex items-center justify-between border-b border-[#c7ddb5]/40 py-2.5">
                  <div className="flex flex-col w-[180px]">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="w-7 h-7 border-none shrink-0 rounded-full">
                        <AvatarFallback className="text-[10px] font-extrabold text-[#658354] bg-[#ddead1]">
                          {emp.name ? emp.name.charAt(0).toUpperCase() : 'E'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-bold text-[13px] text-[#102015] truncate">{emp.name}</span>
                    </div>
                    {isLeaveDisabled && (
                      <span className="text-[9px] text-[#D95F5F] font-bold ml-10 leading-none mt-1 uppercase tracking-wider">Leave limit reached</span>
                    )}
                  </div>
  
                  <div className="flex items-center gap-1.5">
                    {isBeforeJoined ? (
                      <div className="text-[11px] font-bold text-[#94A3B8] flex items-center justify-center w-[146px] bg-[#F1F5F9] rounded-lg h-8">
                        ✖ Not Joined
                      </div>
                    ) : (
                      statuses.map((s) => (
                        <button
                          key={s.value}
                          type="button"
                          onClick={() => !s.disabled && handleStatusChange(emp.id.toString(), s.value, emp.name)}
                          disabled={s.disabled}
                          className={`w-8 h-8 border rounded-lg font-bold text-[11px] transition-colors flex items-center justify-center ${
                            currentStatus === s.value 
                              ? 'bg-[#658354] text-white border-transparent shadow-sm' 
                              : s.disabled 
                                ? 'bg-slate-50 text-slate-300 border-[#c7ddb5]/50 cursor-not-allowed'
                                : 'bg-white text-[#102015] border-[#c7ddb5] hover:bg-[#ddead1] hover:text-[#658354] transition-all cursor-pointer'
                          }`}
                          title={s.disabled ? (isLeaveDisabled ? 'Limit reached' : 'Use Paid Leave') : ''}
                        >
                          {s.label}
                        </button>
                      ))
                    )}
                  </div>
  
                  <div className="w-[90px]">
                    {!isBeforeJoined && (
                      <Input 
                        type="time" 
                        value={currentCheckIn} 
                        onChange={(e: any) => handleTimeChange(emp.id.toString(), e.target.value, emp.name)} 
                        disabled={currentStatus !== 'P'}
                        className={`h-8 border border-[#c7ddb5] rounded-lg bg-white font-medium text-[#102015] text-[11px] focus-visible:ring-1 focus-visible:ring-[#658354] focus-visible:border-[#658354] transition-all px-2 ${
                          currentStatus !== 'P' ? 'opacity-40 cursor-not-allowed' : ''
                        }`}
                      />
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
        
        <div className="flex justify-end gap-2 mt-6 shrink-0 pt-4 border-t border-[#c7ddb5]/40">
          <Button variant="outline" onClick={onCancel} className="h-10 px-5 border border-[#c7ddb5] rounded-xl bg-white text-[13px] font-bold text-[#64748B] hover:bg-[#ddead1]/30 transition-colors cursor-pointer">Cancel</Button>
          <Button 
            onClick={handleSaveClick} 
            disabled={isWeekend}
            className={`h-10 px-6 bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl text-[13px] font-bold transition-all active:scale-95 cursor-pointer ${
              isWeekend ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            Save Attendance
          </Button>
        </div>
      </div>
    </div>
  )
}
