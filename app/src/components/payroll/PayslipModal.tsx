import { Button } from "../ui/button"
import type { Dayjs } from "dayjs"

interface PayslipModalProps {
  isOpen: boolean
  onClose: () => void
  employee: {
    id: string
    name: string
    daysWorked: string
    gross: string
    pf: string
    tds: string
    netPay: string
  } | null
  currentDate: Dayjs
}

export function PayslipModal({ isOpen, onClose, employee, currentDate }: PayslipModalProps) {
  if (!isOpen || !employee) return null

  // Calculate breakdown
  const grossNum = parseFloat(employee.gross.replace(/[^0-9.-]+/g, '')) || 0
  const basic = Math.round(grossNum * 0.60)
  const hra = Math.round(grossNum * 0.24)
  const allow = grossNum - basic - hra // Ensure it sums up exactly
  
  const pfNum = parseFloat(employee.pf.replace(/[^0-9.-]+/g, '')) || 0
  const tdsNum = parseFloat(employee.tds.replace(/[^0-9.-]+/g, '')) || 0
  const totalDeductions = pfNum + tdsNum
  
  const netPayNum = grossNum - totalDeductions

  const monthName = currentDate.format('MMMM').toUpperCase()
  const year = currentDate.format('YYYY')
  const issuedDate = currentDate.endOf('month').format('MMM DD, YYYY').toUpperCase()
  const slipNo = `#PS-${currentDate.format('YYMM')}-${employee.id.padStart(3, '0')}`

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm select-none">
      <div className="flex flex-col gap-3">
        {/* Header outside the card */}
        <div className="flex items-center text-white">
          <h1 className="font-bold text-lg font-outfit">Slip Preview</h1>
        </div>

        {/* Main Card */}
        <div className="bg-white border border-[#c7ddb5] rounded-2xl p-6 w-[450px] shadow-xl flex flex-col gap-4">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <h2 className="font-bold text-xl text-[#102015] font-outfit">Acme Co. · Payslip</h2>
              <p className="font-semibold text-[10px] text-[#64748B] tracking-wider mt-0.5">{monthName} {year}</p>
            </div>
            <div className="text-right font-bold text-[10px] text-[#64748B] uppercase">
              <p>SLIP {slipNo}</p>
              <p className="mt-0.5">ISSUED {issuedDate}</p>
            </div>
          </div>

          <div className="border-b border-[#c7ddb5] w-full" />

          {/* Employee Info */}
          <div className="space-y-1.5 py-1">
            <div className="flex justify-between text-[13px]">
              <span className="text-[#64748B] font-semibold">Employee</span>
              <span className="font-bold text-[#102015]">{employee.name} · E-{employee.id.padStart(3, '0')}</span>
            </div>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#64748B] font-semibold">Days worked</span>
              <span className="font-bold text-[#102015]">{employee.daysWorked}</span>
            </div>
          </div>

          <div className="border-b border-[#c7ddb5]/60 w-full" />

          {/* Earnings & Deductions Grid */}
          <div className="grid grid-cols-2 gap-8 text-[12px] py-1">
            {/* Earnings */}
            <div className="space-y-2">
              <h3 className="font-bold text-[#64748B] tracking-wider uppercase text-[10px]">EARNINGS</h3>
              <div className="flex justify-between font-semibold text-[#102015]">
                <span>Basic</span>
                <span className="font-bold">₹{basic.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#102015]">
                <span>HRA</span>
                <span className="font-bold">₹{hra.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#102015]">
                <span>Allow.</span>
                <span className="font-bold">₹{allow.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-[#c7ddb5]/60 pt-2 text-[#102015]">
                <span>Gross</span>
                <span>₹{grossNum.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Deductions */}
            <div className="space-y-2">
              <h3 className="font-bold text-[#64748B] tracking-wider uppercase text-[10px]">DEDUCTIONS</h3>
              <div className="flex justify-between font-semibold text-[#102015]">
                <span>PF</span>
                <span className="font-bold text-[#D95F5F]">₹{pfNum.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#102015]">
                <span>TDS</span>
                <span className="font-bold text-[#D95F5F]">₹{tdsNum.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#64748B]">
                <span>—</span>
                <span className="font-bold">—</span>
              </div>
              <div className="flex justify-between font-bold border-t border-[#c7ddb5]/60 pt-2 text-[#102015]">
                <span>Total</span>
                <span>₹{totalDeductions.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Net Pay Box */}
          <div className="bg-[#ddead1] border border-[#c7ddb5] rounded-xl p-3.5 flex justify-between items-center mt-2 shadow-sm">
            <span className="font-bold text-md text-[#658354] font-outfit">Net Pay</span>
            <span className="font-extrabold text-xl text-[#658354]">₹{netPayNum.toLocaleString('en-IN')}</span>
          </div>

          {/* Close Button */}
          <div className="flex justify-end mt-2">
            <Button 
              onClick={onClose} 
              className="bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl px-5 h-9 font-bold text-[12px] cursor-pointer shadow-sm"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
