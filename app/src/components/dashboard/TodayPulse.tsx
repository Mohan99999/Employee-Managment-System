interface TodayPulseProps {
  present: number
  onLeave: number
  absent: number
}

export function TodayPulse({ present, onLeave, absent }: TodayPulseProps) {
  const today = new Date()
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
  const formattedDate = `${days[today.getDay()]} · ${months[today.getMonth()]} ${today.getDate()}`

  const totalSum = Math.max(1, present + onLeave + absent)

  // Calculate percentages
  const presentPct = (present / totalSum) * 100
  const leavePct = (onLeave / totalSum) * 100
  const absentPct = (absent / totalSum) * 100

  return (
    <div className="w-full font-outfit">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-[17px] font-bold text-[#102315]">Today's pulse</h3>
        <span className="text-[11px] font-bold text-[#64745F] tracking-wider uppercase select-none">
          {formattedDate}
        </span>
      </div>

      <div className="h-9 flex gap-1 mb-4 select-none">
        {present > 0 && (
          <div
            className="bg-[#87ab69] text-white flex items-center justify-center font-bold text-[13px] rounded-lg shadow-sm"
            style={{ flexGrow: presentPct, minWidth: '40px' }}
            title={`${present} Present`}
          >
            {present} present
          </div>
        )}
        {onLeave > 0 && (
          <div
            className="bg-[#D9A441] text-white flex items-center justify-center font-bold text-[13px] rounded-lg shadow-sm"
            style={{ flexGrow: leavePct, minWidth: '24px' }}
            title={`${onLeave} On Leave`}
          >
            {onLeave}
          </div>
        )}
        {absent > 0 && (
          <div
            className="bg-[#D95F5F] text-white flex items-center justify-center font-bold text-[13px] rounded-lg shadow-sm"
            style={{ flexGrow: absentPct, minWidth: '24px' }}
            title={`${absent} Absent`}
          >
            {absent}
          </div>
        )}
        {present === 0 && onLeave === 0 && absent === 0 && (
          <div className="w-full bg-[#ddead1] rounded-lg flex items-center justify-center font-medium text-[13px] text-[#64745F]">
            No activity today
          </div>
        )}
      </div>

      <div className="flex gap-4 select-none">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#64745F]">
          <div className="w-3.5 h-3.5 bg-[#87ab69] rounded-[4px]"></div> Present
        </div>
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#64745F]">
          <div className="w-3.5 h-3.5 bg-[#D9A441] rounded-[4px]"></div> On leave
        </div>
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#64745F]">
          <div className="w-3.5 h-3.5 bg-[#D95F5F] rounded-[4px]"></div> Absent
        </div>
      </div>
    </div>
  )
}
