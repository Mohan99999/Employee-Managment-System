import { Search } from 'lucide-react'
import { Button } from './button'

interface NoResultsProps {
  onClear: () => void
  title?: string
  description?: string
  buttonText?: string
}

export function NoResults({ 
  onClear,
  title = "No results found",
  description = "We couldn't find anything matching your current search or filter criteria. Try adjusting them!",
  buttonText = "Clear all filters"
}: NoResultsProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center font-outfit">
      <div className="w-20 h-20 bg-[#f2f6ee] border border-[#c7ddb5] rounded-full flex items-center justify-center mb-5 shadow-sm">
        <Search size={32} strokeWidth={2.5} className="text-[#64748B]/60" />
      </div>
      <h3 className="text-[20px] font-extrabold text-[#102015] mb-2">{title}</h3>
      <p className="text-[#64748B] font-semibold text-[14px] mb-8 max-w-sm">
        {description}
      </p>
      <Button
        onClick={onClear}
        className="bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl px-8 h-11 font-bold text-[14px] shadow-sm transition-all cursor-pointer"
      >
        {buttonText}
      </Button>
    </div>
  )
}
