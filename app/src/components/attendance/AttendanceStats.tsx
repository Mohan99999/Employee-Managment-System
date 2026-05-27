import { CheckCircle2, CalendarDays, Star, Clock } from 'lucide-react'
import { StatCard } from '../ui/StatCard'

interface AttendanceStatsProps {
  currentAvg: number
  diff: number
  prevMonthName: string
  totalLeaves: number
  leavePeople: number
  perfectMonths: number
  lateEntries: number
  lateDiff: number
}

export function AttendanceStats({
  currentAvg,
  diff,
  prevMonthName,
  totalLeaves,
  leavePeople,
  perfectMonths,
  lateEntries,
  lateDiff
}: AttendanceStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full shrink-0 select-none">
      <StatCard
        title="Avg Attendance"
        value={`${currentAvg}%`}
        icon={CheckCircle2}
        colorClass="text-[#658354]"
        bgClass="bg-[#c7ddb5]"
        subtext={
          <span className={diff >= 0 ? 'text-[#658354]' : 'text-[#D95F5F]'}>
            {diff >= 0 ? '↑' : '↓'} {Math.abs(diff)}pt vs {prevMonthName.slice(0, 3)}
          </span>
        }
      />

      <StatCard
        title="Total Leaves"
        value={totalLeaves}
        icon={CalendarDays}
        colorClass="text-[#87ab69]"
        bgClass="bg-[#ddead1]"
        subtext={`across ${leavePeople} people`}
      />

      <StatCard
        title="Perfect Months"
        value={perfectMonths}
        icon={Star}
        colorClass="text-[#D9A441]"
        bgClass="bg-[#FEF3C7]"
        subtext="no absences"
      />

      <StatCard
        title="Late Entries"
        value={lateEntries}
        icon={Clock}
        colorClass="text-[#D95F5F]"
        bgClass="bg-[#FEE2E2]"
        subtext={
          <span className={lateDiff >= 0 ? 'text-[#D95F5F]' : 'text-[#658354]'}>
            {lateDiff >= 0 ? '↑' : '↓'} {Math.abs(lateDiff)} vs last month
          </span>
        }
      />
    </div>
  )
}