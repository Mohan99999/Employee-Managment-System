import { ChevronLeft, ChevronRight, Download, Plus } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { SearchBar } from "../ui/SearchBar"
import { Button } from "../ui/button"

interface AttendanceFiltersProps {
  monthName: string
  year: string
  deptFilter: string
  searchQuery: string
  onPreviousMonth: () => void
  onNextMonth: () => void
  onDeptChange: (dept: string) => void
  onSearchChange: (query: string) => void
  onExport?: () => void
  onMarkToday?: () => void
  isWeekendToday?: boolean
}

export function AttendanceFilters({
  monthName,
  year,
  deptFilter,
  searchQuery,
  onPreviousMonth,
  onNextMonth,
  onDeptChange,
  onSearchChange,
  onExport,
  onMarkToday,
  isWeekendToday
}: AttendanceFiltersProps) {
  return (
    <div className="flex items-center justify-between shrink-0 select-none">
      <div className="flex items-center gap-2.5">
        <div className="flex items-center border border-[#c7ddb5] rounded-xl bg-white overflow-hidden h-11 shadow-sm select-none">
          <button
            onClick={onPreviousMonth}
            className="px-3.5 h-full hover:bg-[#ddead1]/40 border-r border-[#c7ddb5] transition-colors cursor-pointer text-[#102315]"
          >
            <ChevronLeft size={16} strokeWidth={2.5} />
          </button>
          <div className="px-5 font-bold text-[13px] min-w-[145px] text-center text-[#102315]">
            {monthName} {year}
          </div>
          <button
            onClick={onNextMonth}
            className="px-3.5 h-full hover:bg-[#ddead1]/40 border-l border-[#c7ddb5] transition-colors cursor-pointer text-[#102315]"
          >
            <ChevronRight size={16} strokeWidth={2.5} />
          </button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-11 px-4 border border-[#c7ddb5] shadow-sm rounded-xl bg-white flex items-center gap-2 text-[13px] font-medium text-[#64745F] cursor-pointer hover:bg-[#ddead1]/40 transition-all select-none outline-none min-w-[155px]">
              Department: <span className="text-[#102315] font-bold ml-auto">{deptFilter} <span className="text-[#64745F]/60 ml-1 text-[10px]">▼</span></span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="border border-[#c7ddb5] shadow-md rounded-xl font-medium bg-white">
            {['All', 'Engineering', 'Design', 'Sales', 'HR', 'Finance'].map((dept) => (
              <DropdownMenuItem key={dept} onClick={() => onDeptChange(dept)} className="cursor-pointer hover:bg-[#ddead1]/40 hover:text-[#87ab69] text-[13px]">
                {dept}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search employee..."
          className="h-11 min-w-[160px] bg-white border border-[#c7ddb5] shadow-sm text-[13px] rounded-xl"
        />
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          {[
            { char: 'P', label: 'Present', color: 'bg-[#ddead1] text-[#87ab69]' },
            { char: 'A', label: 'Absent', color: 'bg-[#FEE2E2] text-[#D95F5F]' },
            { char: 'L', label: 'Leave', color: 'bg-[#FEF3C7] text-[#D9A441]' },
            { char: 'H', label: 'Half-day', color: 'bg-[#E0F2FE] text-[#0284C7]' },
            { char: 'W', label: 'Weekend', color: 'bg-[#F1F5F9] text-[#64748B]' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-1.5 select-none">
              <div className={`w-[22px] h-[22px] rounded-md flex items-center justify-center font-extrabold text-[9px] ${item.color}`}>
                {item.char}
              </div>
              <span className="text-[10px] font-bold text-[#64745F] uppercase tracking-wider">{item.label}</span>
            </div>
          ))}
        </div>

        <div className="h-6 w-[1px] bg-[#c7ddb5]" />

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="flex items-center gap-2 px-3 h-10 border border-[#c7ddb5] rounded-xl bg-white text-[12px] font-bold text-[#102315] shadow-sm hover:bg-[#ddead1]/40 hover:text-[#87ab69] transition-all cursor-pointer"
            onClick={onExport}
          >
            <Download size={13} strokeWidth={2.5} /> Export CSV
          </Button>
          <Button
            className={`bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl px-4 h-10 font-bold text-[12px] shadow-sm transition-all flex items-center gap-2 ${
              isWeekendToday ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            }`}
            onClick={(e) => {
              if (isWeekendToday) {
                e.preventDefault()
              }
              onMarkToday?.()
            }}
          >
            <Plus size={13} strokeWidth={2.5} /> Mark Attendance
          </Button>
        </div>
      </div>
    </div>
  )
}
