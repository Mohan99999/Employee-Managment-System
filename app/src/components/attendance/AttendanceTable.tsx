import { Avatar, AvatarFallback } from "../ui/avatar"
import { NoResults } from "../ui/NoResults"
import dayjs from 'dayjs'
import { PageSizeSelector } from "../ui/PageSizeSelector"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "../../lib/utils"
import { Skeleton } from "../ui/skeleton"

interface AttendanceTableProps {
  employeesList: any[]
  days: number[]
  dayNames: string[]
  getStatus: (empId: string, day: number) => string
  getStatusColor: (status: string) => string
  getStatusText: (status: string) => string
  getEmployeeSum: (empId: string) => string
  onCellClick: (empId: string, day: number) => void
  onClearFilters: () => void
  isCellDisabled?: (empId: string, day: number) => boolean
  isLoading?: boolean
  month?: string
  year?: string
  page?: number
  limit?: number
  total?: number
  onPageChange?: (page: number) => void
  onLimitChange?: (limit: number) => void
}

export function AttendanceTable({
  employeesList,
  days,
  dayNames,
  getStatus,
  getStatusColor,
  getStatusText,
  getEmployeeSum,
  onCellClick,
  onClearFilters,
  isCellDisabled,
  isLoading,
  month,
  year,
  page,
  limit,
  total,
  onPageChange,
  onLimitChange
}: AttendanceTableProps) {
  const isToday = (day: number) => {
    if (!month || !year) return false
    const today = dayjs()
    return (
      today.date() === day &&
      today.month() + 1 === parseInt(month) &&
      today.year() === parseInt(year)
    )
  }

  return (
    <div className="flex-1 min-h-0 border border-[#c7ddb5] rounded-2xl bg-white overflow-hidden flex flex-col mb-3 shadow-sm select-none">
      <div className="flex-1 overflow-auto scrollbar-hide">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-white z-20">
            <tr className="border-b border-[#c7ddb5]">
              <th className="sticky left-0 bg-white z-30 p-2.5 text-left border-r border-[#c7ddb5] w-[180px]">
                <span className="text-[10px] font-bold tracking-wider text-[#64745F] uppercase">EMPLOYEE</span>
              </th>
              {days.map((day, i) => {
                const todayActive = isToday(day)
                return (
                  <th key={day} className={`p-1 min-w-[30px] transition-colors ${todayActive ? 'bg-[#EFF6FF]' : ''}`}>
                    <div className="flex flex-col items-center select-none">
                      <span className={`text-[9px] font-bold leading-tight ${todayActive ? 'text-[#2563EB]' : 'text-[#64745F]'}`}>{dayNames[i]}</span>
                      <span className={`text-[11px] font-extrabold leading-tight ${todayActive ? 'text-[#2563EB]' : 'text-[#102315]'}`}>{day}</span>
                    </div>
                  </th>
                )
              })}
              <th className="p-2.5 text-center w-[80px] border-l border-[#c7ddb5] bg-white">
                <span className="text-[10px] font-bold tracking-wider text-[#64745F] uppercase">SUM</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: limit || 10 }).map((_, index) => (
                <tr key={index} className="border-b border-[#c7ddb5]/30 bg-white">
                  <td className="sticky left-0 bg-white z-10 p-2 border-r border-[#c7ddb5]">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="w-7 h-7 rounded-full shrink-0" />
                      <Skeleton className="h-4 w-[100px]" />
                    </div>
                  </td>
                  {days.map((day) => (
                    <td key={day} className="p-0.5">
                      <Skeleton className="w-full h-7 rounded-lg" />
                    </td>
                  ))}
                  <td className="p-2 border-l border-[#c7ddb5]">
                    <Skeleton className="h-4 w-6 mx-auto" />
                  </td>
                </tr>
              ))
            ) : employeesList.length > 0 ? (
              employeesList.map((emp: any) => (
                <tr key={emp.id} className="border-b border-[#c7ddb5]/30 hover:bg-[#ddead1]/10 transition-colors group">
                  <td className="sticky left-0 bg-white group-hover:bg-[#ddead1]/15 z-10 p-2 border-r border-[#c7ddb5] transition-colors">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="w-7 h-7 border-none rounded-full shrink-0">
                        <AvatarFallback className="text-[10px] font-extrabold text-[#87ab69] bg-[#ddead1]">
                          {emp.name ? emp.name.charAt(0).toUpperCase() : 'E'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-[13px] text-[#102315] hover:text-[#87ab69] transition-colors whitespace-nowrap">
                        {emp.name ? emp.name.toLowerCase() : ''}
                      </span>
                    </div>
                  </td>
                  {days.map((day) => {
                    const status = getStatus(emp.id, day)
                    const todayActive = isToday(day)
                    return (
                      <td key={day} className={`p-0.5 transition-colors ${todayActive ? 'bg-[#EFF6FF]/20' : ''}`}>
                        <div
                          onClick={() => !isCellDisabled?.(emp.id, day) && onCellClick(emp.id, day)}
                          className={`w-full h-7 rounded-lg border border-transparent flex items-center justify-center font-bold text-[10px] transition-transform select-none ${getStatusColor(status)} ${isCellDisabled?.(emp.id, day)
                              ? 'opacity-40 cursor-not-allowed'
                              : 'cursor-pointer hover:scale-105 active:scale-95'
                            }`}
                        >
                          {getStatusText(status)}
                        </div>
                      </td>
                    )
                  })}
                  <td className="p-2 text-center border-l border-[#c7ddb5]">
                    <span className="font-bold text-[12px] text-[#64745F]">{getEmployeeSum(emp.id)}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={days.length + 2} className="p-4">
                  <NoResults onClear={onClearFilters} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {page && limit && total !== undefined && onPageChange && onLimitChange && (
        <footer className="shrink-0 py-3.5 px-5 flex justify-between items-center border-t border-[#c7ddb5] bg-white rounded-b-2xl select-none">
          <PageSizeSelector value={limit} onChange={onLimitChange} total={total} />
          
          <nav role="navigation" aria-label="pagination" className="flex items-center gap-1.5">
            {/* Previous Page Button */}
            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="w-9 h-9 rounded-lg border border-[#c7ddb5] bg-white text-[#64745F] flex items-center justify-center transition-all hover:bg-[#ddead1]/20 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer outline-none"
            >
              <ChevronLeft size={16} strokeWidth={2.5} />
            </button>

            {/* Page Numbers */}
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.ceil(total / limit) }).map((_, index) => {
                const pageNum = index + 1
                const isActive = pageNum === page
                const totalPages = Math.ceil(total / limit)
                
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= page - 1 && pageNum <= page + 1)
                ) {
                  return (
                    <button
                      type="button"
                      key={pageNum}
                      onClick={() => onPageChange(pageNum)}
                      className={cn(
                        "w-9 h-9 rounded-lg flex items-center justify-center font-bold text-[13px] transition-all cursor-pointer outline-none",
                        isActive
                          ? "bg-[#ddead1] text-[#87ab69] border border-[#c7ddb5] shadow-sm font-extrabold hover:bg-[#c7ddb5]"
                          : "text-[#64745F] hover:text-[#87ab69] hover:bg-[#ddead1]/30"
                      )}
                    >
                      {pageNum}
                    </button>
                  )
                }

                if (pageNum === 2 || pageNum === totalPages - 1) {
                  return (
                    <span
                      key={pageNum}
                      className="w-9 h-9 flex items-center justify-center font-bold text-[13px] text-[#64745F]/60 select-none"
                    >
                      ...
                    </span>
                  )
                }

                return null
              })}
            </div>

            {/* Next Page Button */}
            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page === Math.ceil(total / limit) || Math.ceil(total / limit) === 0}
              className="w-9 h-9 rounded-lg border border-[#c7ddb5] bg-white text-[#64745F] flex items-center justify-center transition-all hover:bg-[#ddead1]/20 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer outline-none"
            >
              <ChevronRight size={16} strokeWidth={2.5} />
            </button>
          </nav>
        </footer>
      )}
    </div>
  )
}
