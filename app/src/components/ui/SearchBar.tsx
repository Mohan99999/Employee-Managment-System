import { Search } from 'lucide-react'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className = ""
}: SearchBarProps) {
  return (
    <div className={`rounded-xl bg-white px-4 flex items-center gap-2 hover:bg-[#F8FAFC] transition-all cursor-text group ${className}`}>
      <Search size={16} className="text-[#94A3B8] group-focus-within:text-[#64748B] transition-colors flex-shrink-0" strokeWidth={2} />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent border-none outline-none font-outfit font-medium text-[13px] w-full placeholder:text-[#94A3B8] focus:outline-none focus:ring-0 text-[#1E293B]"
      />
    </div>
  )
}
