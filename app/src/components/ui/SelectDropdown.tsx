import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"

interface SelectDropdownProps {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
  minWidthClass?: string
}

export function SelectDropdown({
  label,
  value,
  options,
  onChange,
  minWidthClass = "min-w-[140px]"
}: SelectDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className={`h-11 px-4 border border-[#E2ECE0] shadow-sm rounded-xl bg-white flex items-center gap-2 text-[13px] font-medium text-[#64748B] cursor-pointer hover:bg-[#E2ECE0]/20 transition-all select-none ${minWidthClass} outline-none`}>
          {label}: <span className="text-[#1C2E24] font-bold ml-auto">{value} <span className="text-[#94A3B8] ml-1">▼</span></span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="border border-[#E2ECE0] shadow-md rounded-xl font-medium bg-white">
        {options.map((opt) => (
          <DropdownMenuItem key={opt} onClick={() => onChange(opt)} className="cursor-pointer hover:bg-[#E2ECE0]/40 hover:text-[#2D5A27] text-[13px]">
            {opt}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
