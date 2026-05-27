import { ChevronLeft, ChevronRight, DollarSign, Check, Zap } from 'lucide-react'
import type { Dayjs } from 'dayjs'

interface PayrollStatsProps {
  currentDate: Dayjs
  onPrevMonth: () => void
  onNextMonth: () => void
  totalGross?: string
  totalNet?: string
  totalDeductions?: string
  employeeCount?: number
}

export function PayrollStats({ 
  currentDate, 
  onPrevMonth, 
  onNextMonth,
  totalGross = "₹0",
  totalNet = "₹0",
  totalDeductions = "₹0",
  employeeCount = 0
}: PayrollStatsProps) {
  const monthName = currentDate.format('MMMM')
  const year = currentDate.format('YYYY')

  // Parse numeric values to calculate average
  const grossNum = parseFloat(totalGross.replace(/[^0-9.-]+/g, '')) || 0
  const avgSalary = employeeCount > 0 ? Math.round(grossNum / employeeCount) : 0
  const formattedAvg = `avg ₹${avgSalary.toLocaleString('en-IN')}`

  return (
    <div className="grid grid-cols-4 gap-4 shrink-0 select-none">
      
      {/* Period Card */}
      <div className="bg-white border border-[#c7ddb5] rounded-2xl p-5 shadow-sm flex flex-col justify-between h-[120px]">
        <span className="text-[11px] font-bold tracking-wider uppercase text-[#64748B]">PERIOD</span>
        <div className="flex items-center justify-between">
          <button 
            onClick={onPrevMonth}
            className="w-8 h-8 border border-[#c7ddb5] rounded-full flex items-center justify-center hover:bg-[#ddead1] text-[#658354] bg-white transition-all cursor-pointer shadow-sm outline-none"
          >
            <ChevronLeft size={16} strokeWidth={2.5} />
          </button>
          <div className="text-center">
            <div className="text-[17px] font-bold text-[#102015] font-outfit">{monthName} {year}</div>
            <div className="text-[11px] text-[#64748B] font-medium mt-0.5">21 working days</div>
          </div>
          <button 
            onClick={onNextMonth}
            className="w-8 h-8 border border-[#c7ddb5] rounded-full flex items-center justify-center hover:bg-[#ddead1] text-[#658354] bg-white transition-all cursor-pointer shadow-sm outline-none"
          >
            <ChevronRight size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Gross Payroll Card */}
      <div className="bg-white border border-[#c7ddb5] rounded-2xl p-5 shadow-sm flex items-center justify-between h-[120px]">
        <div className="flex flex-col justify-between h-full">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#64748B]">Gross Payroll</span>
          <div>
            <div className="text-2xl font-bold text-[#102015] font-outfit tracking-tight">{totalGross}</div>
            <div className="text-[11px] text-[#64748B] font-medium mt-0.5">{employeeCount} employees · {formattedAvg}</div>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#FDF2F8] text-[#DB2777] flex items-center justify-center shadow-sm">
          <DollarSign size={20} strokeWidth={2.5} />
        </div>
      </div>

      {/* Net Payable Card */}
      <div className="bg-white border border-[#c7ddb5] rounded-2xl p-5 shadow-sm flex items-center justify-between h-[120px]">
        <div className="flex flex-col justify-between h-full">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#64748B]">Net Payable</span>
          <div>
            <div className="text-2xl font-bold text-[#102015] font-outfit tracking-tight">{totalNet}</div>
            <div className="text-[11px] text-[#64748B] font-medium mt-0.5">after {totalDeductions} deductions</div>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shadow-sm">
          <Check size={20} strokeWidth={2.5} />
        </div>
      </div>

      {/* Run Status Card */}
      <div className="bg-white border border-[#c7ddb5] rounded-2xl p-5 shadow-sm flex items-center justify-between h-[120px]">
        <div className="flex flex-col justify-between h-full">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#64748B]">Run Status</span>
          <div>
            <div className="text-2xl font-bold text-[#102015] font-outfit tracking-tight">71%</div>
            <div className="text-[11px] text-[#64748B] font-medium mt-0.5">Step 5 of 7 - ETA May 30</div>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#D9A441] flex items-center justify-center shadow-sm">
          <Zap size={20} strokeWidth={2.5} fill="#D9A441" />
        </div>
      </div>

    </div>
  )
}
