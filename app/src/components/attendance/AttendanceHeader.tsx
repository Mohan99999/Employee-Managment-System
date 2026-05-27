import { Button } from "../ui/button"
import { Avatar, AvatarFallback } from "../ui/avatar"
import { Download, Plus } from 'lucide-react'

interface AttendanceHeaderProps {
  monthName: string
  year: string
  onExport?: () => void
  onMarkToday?: () => void
}

export function AttendanceHeader({ monthName, year, onExport, onMarkToday }: AttendanceHeaderProps) {
  return (
    <header className="shrink-0 mb-3 flex justify-between items-start">
      <div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-[#2D5A27] uppercase tracking-wider ml-1 select-none">
          <span className="text-[#2D5A27]/80">ATTENDANCE</span>
          <span>/</span>
          <span className="text-[#4E5D52]">{monthName.toUpperCase()} {year}</span>
        </div>
        <h1 className="text-3xl font-bold text-[#1C2E24] leading-tight">
          Attendance
        </h1>
      </div>

      <div className="flex items-center gap-2.5">
        <Button 
          variant="outline" 
          className="flex items-center gap-2 px-4 h-10 border border-[#E2ECE0] rounded-xl bg-white text-[13px] font-bold text-[#1C2E24] shadow-sm hover:bg-[#E2ECE0]/20 hover:text-[#2D5A27] transition-all cursor-pointer"
          onClick={onExport}
        >
          <Download size={14} strokeWidth={2.5} /> Export CSV
        </Button>
        <Button 
          className="bg-[#E2ECE0] hover:bg-[#D0E2CF] text-[#2D5A27] border border-[#C8DCBE] rounded-xl px-5 h-10 font-bold text-[13px] shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          onClick={onMarkToday}
        >
          <Plus size={14} strokeWidth={2.5} /> Mark Attendance
        </Button>
        <Avatar className="w-9 h-9 border border-[#E2ECE0] bg-[#E2ECE0] text-[#2D5A27] rounded-full">
          <AvatarFallback className="font-bold text-[13px]">AK</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
