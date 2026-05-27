import * as React from "react"
import { cn } from "../../lib/utils"

interface PageSizeSelectorProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  value: number
  onChange: (value: number) => void
  options?: number[]
  total?: number
}

export function PageSizeSelector({
  value,
  onChange,
  options = [10, 25, 50],
  total,
  className,
  ...props
}: PageSizeSelectorProps) {
  return (
    <div className={cn("flex items-center gap-2 text-[13px] font-medium text-[#64748B]", className)} {...props}>
      <span>Show</span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-9 border border-[#E2ECE0] rounded-lg bg-white font-bold text-[#1C2E24] px-2.5 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]/20 cursor-pointer transition-all hover:bg-[#E2ECE0]/20 shadow-sm select-none"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {total !== undefined ? (
        <span>from {total} data</span>
      ) : (
        <span>results per page</span>
      )}
    </div>
  )
}
