import { Download, Zap } from 'lucide-react'
import { Button } from '../ui/button'

interface PayrollHeaderProps {
  selectedCount: number
  onGenerateSelected: () => void
  onExportAll: () => void
  monthYear: string
}

export function PayrollHeader({ 
  selectedCount, 
  onGenerateSelected, 
  onExportAll, 
  monthYear
}: PayrollHeaderProps) {
  return (
    <div className="flex justify-between items-center shrink-0 select-none">
      <div>
        <div className="text-[11px] font-bold tracking-wider uppercase text-[#64748B] mb-1">
          PAYROLL / {monthYear.toUpperCase()}
        </div>
        <h1 className="text-3xl font-bold text-[#102015] font-outfit tracking-tight">
          Pay Slips
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <Button 
          variant="outline" 
          onClick={onExportAll}
          className="border border-[#c7ddb5] rounded-xl px-4 h-10 font-bold text-[12px] bg-white text-[#658354] hover:bg-[#ddead1] transition-all flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <Download size={14} strokeWidth={2.5} /> Export all PDFs
        </Button>
        <Button 
          onClick={onGenerateSelected}
          disabled={selectedCount === 0}
          className="bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl px-5 h-10 font-bold text-[12px] transition-all flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Zap size={14} strokeWidth={2.5} fill="white" /> Generate selected ({selectedCount})
        </Button>
      </div>
    </div>
  )
}
