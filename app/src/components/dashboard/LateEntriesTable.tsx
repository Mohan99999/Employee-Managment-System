import type { LateEntry } from '../../types/dashboard.types'
import { Avatar, AvatarFallback } from '../ui/avatar'

export function LateEntriesTable({ data }: { data: LateEntry[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-32 flex flex-col items-center justify-center text-center p-8 select-none">
        <p className="text-[13px] font-semibold text-[#64745F]">No late entries today</p>
      </div>
    )
  }

  return (
    <div className="w-full flex flex-col gap-2 font-outfit select-none mt-2">
      {data.map((entry) => (
        <div
          key={entry.id}
          className="flex items-center justify-between py-3 px-4 bg-[#ddead1]/50 hover:bg-[#ddead1] transition-colors rounded-xl border border-[#c7ddb5]/60"
        >
          {/* Left: Avatar + Name & Subtitle */}
          <div className="flex items-center gap-3 w-5/12 min-w-0">
            <Avatar className="w-9 h-9 border-none shrink-0 rounded-full">
              <AvatarFallback className="font-extrabold text-[12px] bg-[#c7ddb5] text-[#658354]">
                {entry.avatar}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-[14px] text-[#102315] truncate leading-tight">
                {entry.name.toLowerCase()}
              </span>
              <span className="text-[10px] font-bold text-[#87ab69] truncate uppercase tracking-wider mt-0.5">
                {entry.department}
              </span>
            </div>
          </div>

          {/* Middle: Department in all-caps */}
          <div className="w-3/12 text-center truncate">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64745F]">
              {entry.department}
            </span>
          </div>

          {/* Right: Time and "(LATE)" flag in red */}
          <div className="w-4/12 text-right shrink-0">
            <span className="text-[13px] font-bold text-[#D95F5F] tracking-tight">
              {entry.time}
              <span className="text-[11px] font-bold ml-1 uppercase">
                (LATE)
              </span>
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
