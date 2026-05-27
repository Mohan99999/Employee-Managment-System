import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  colorClass?: string
  bgClass?: string
  subtext?: ReactNode
}

export function StatCard({ title, value, icon: Icon, colorClass, bgClass, subtext }: StatCardProps) {
  // Use user specified theme green defaults if not custom colored
  const finalBgClass = bgClass || 'bg-[#c7ddb5]'
  const finalColorClass = colorClass || 'text-[#658354]'

  return (
    <div className="bg-white rounded-[18px] p-6 h-32 flex items-center justify-between shadow-sm border border-[#c7ddb5] w-full hover:shadow-md transition-all duration-200 select-none">
      <div className="flex flex-col justify-between h-full py-0.5">
        <span className="text-[10px] font-bold text-[#64745F] tracking-wider uppercase">
          {title}
        </span>
        <div className="flex flex-col">
          <span className="text-3xl font-extrabold text-[#102315] leading-none tracking-tight">
            {value}
          </span>
          {subtext && (
            <div className="text-xs text-[#64745F] mt-1.5 select-none whitespace-nowrap flex items-center gap-1">
              {subtext}
            </div>
          )}
        </div>
      </div>
      <div className={`w-[52px] h-[52px] rounded-full flex items-center justify-center shrink-0 ml-4 ${finalBgClass}`}>
        <Icon className={`w-6 h-6 ${finalColorClass}`} />
      </div>
    </div>
  )
}
