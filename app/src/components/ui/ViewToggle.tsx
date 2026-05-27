import { LayoutList, LayoutGrid as GridIcon } from 'lucide-react'

interface ViewToggleProps {
  viewMode: 'table' | 'cards'
  onChange: (view: 'table' | 'cards') => void
}

export function ViewToggle({ viewMode, onChange }: ViewToggleProps) {
  return (
    <div className="flex items-center text-[13px] font-bold gap-1 bg-white rounded-xl p-1 shadow-sm border border-[#E2ECE0] select-none">
      <button
        onClick={() => onChange('table')}
        className={`flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-lg cursor-pointer ${
          viewMode === 'table'
            ? 'bg-[#E2ECE0] text-[#2D5A27]'
            : 'text-[#64748B] hover:text-[#2D5A27] hover:bg-[#E2ECE0]/40'
        }`}
      >
        <LayoutList size={16} /> Table
      </button>
      <button
        onClick={() => onChange('cards')}
        className={`flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-lg cursor-pointer ${
          viewMode === 'cards'
            ? 'bg-[#E2ECE0] text-[#2D5A27]'
            : 'text-[#64748B] hover:text-[#2D5A27] hover:bg-[#E2ECE0]/40'
        }`}
      >
        <GridIcon size={16} /> Cards
      </button>
    </div>
  )
}
