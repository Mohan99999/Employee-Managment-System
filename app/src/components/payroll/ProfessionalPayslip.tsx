import type { Dayjs } from "dayjs"


interface ProfessionalPayslipProps {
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

export function ProfessionalPayslip({ employee, currentDate }: ProfessionalPayslipProps) {
  if (!employee) return null

  const grossNum = parseFloat(employee.gross.replace(/[^0-9.-]+/g, '')) || 0
  const basic = Math.round(grossNum * 0.60)
  const hra = Math.round(grossNum * 0.24)
  const allow = grossNum - basic - hra
  
  const pfNum = parseFloat(employee.pf.replace(/[^0-9.-]+/g, '')) || 0
  const tdsNum = parseFloat(employee.tds.replace(/[^0-9.-]+/g, '')) || 0
  const totalDeductions = pfNum + tdsNum
  const netPayNum = grossNum - totalDeductions

  const monthName = currentDate.format('MMMM')
  const year = currentDate.format('YYYY')
  const payDate = currentDate.endOf('month').format('DD/MM/YYYY')
  const payPeriod = `${monthName} ${year}`

  const totalDaysInMonth = currentDate.daysInMonth()
  const daysWorkedNum = parseInt(employee.daysWorked.split('/')[0].trim()) || 0
  const lopDays = totalDaysInMonth - daysWorkedNum

  return (
    <div 
      id={`payslip-${employee.id}`} 
      className="bg-white text-black p-8 max-w-[800px] mx-auto font-sans text-[12px]"
      style={{ width: '794px', height: '1123px' }} // A4 size at 96 DPI roughly
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">EMS Corp</h1>
          <p className="text-gray-600">Head Office, Mumbai</p>
        </div>
        <div className="text-right text-gray-400 text-xl font-bold">
          LOGO
        </div>
      </div>

      {/* Title */}
      <div className="border-y border-gray-300 py-2 text-center font-bold text-[14px] mb-4 bg-gray-50">
        Payslip for the month of {payPeriod}
      </div>

      {/* Summary Section */}
      <div className="grid grid-cols-2 border-b border-gray-300 pb-4 mb-4">
        {/* Left: Employee Info */}
        <div className="space-y-1">
          <h3 className="font-bold text-gray-700 mb-2">EMPLOYEE PAY SUMMARY</h3>
          <div className="grid grid-cols-2 gap-x-2">
            <span className="text-gray-600">Employee Name</span>
            <span className="font-bold">: {employee.name}, E-{employee.id.padStart(3, '0')}</span>
            
            <span className="text-gray-600">Designation</span>
            <span>: Software Engineer</span> {/* Hardcoded for now */}
            
            <span className="text-gray-600">Date of Joining</span>
            <span>: 01/01/2023</span> {/* Hardcoded for now */}
            
            <span className="text-gray-600">Pay Period</span>
            <span>: {payPeriod}</span>
            
            <span className="text-gray-600">Pay Date</span>
            <span>: {payDate}</span>
          </div>
        </div>

        {/* Right: Net Pay */}
        <div className="flex flex-col items-center justify-center border-l border-gray-300">
          <span className="text-gray-600 font-medium">Employee Net Pay</span>
          <span className="text-3xl font-bold text-black mt-1">₹{netPayNum.toLocaleString('en-IN')}.00</span>
          <span className="text-gray-600 text-[11px] mt-1">
            Paid Days : {daysWorkedNum} | LOP Days : {lopDays}
          </span>
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="border border-gray-300 mb-4">
        <div className="grid grid-cols-6 font-bold bg-gray-50 border-b border-gray-300 p-2 text-[11px]">
          <div className="col-span-2">EARNINGS</div>
          <div className="text-right">AMOUNT</div>
          <div className="col-span-2 border-l border-gray-300 pl-2">DEDUCTIONS</div>
          <div className="text-right">AMOUNT</div>
        </div>
        
        {/* Rows */}
        <div className="grid grid-cols-6 p-2 border-b border-gray-100">
          <div className="col-span-2 text-gray-600">Basic</div>
          <div className="text-right">₹{basic.toLocaleString('en-IN')}.00</div>
          <div className="col-span-2 border-l border-gray-300 pl-2 text-gray-600">PF</div>
          <div className="text-right">₹{pfNum.toLocaleString('en-IN')}.00</div>
        </div>
        
        <div className="grid grid-cols-6 p-2 border-b border-gray-100">
          <div className="col-span-2 text-gray-600">House Rent Allowance</div>
          <div className="text-right">₹{hra.toLocaleString('en-IN')}.00</div>
          <div className="col-span-2 border-l border-gray-300 pl-2 text-gray-600">TDS</div>
          <div className="text-right">₹{tdsNum.toLocaleString('en-IN')}.00</div>
        </div>
        
        <div className="grid grid-cols-6 p-2 border-b border-gray-100">
          <div className="col-span-2 text-gray-600">Fixed Allowance</div>
          <div className="text-right">₹{allow.toLocaleString('en-IN')}.00</div>
          <div className="col-span-2 border-l border-gray-300 pl-2 text-gray-600">—</div>
          <div className="text-right">—</div>
        </div>
        
        {/* Totals */}
        <div className="grid grid-cols-6 p-2 font-bold bg-gray-50">
          <div className="col-span-2">Gross Earnings</div>
          <div className="text-right">₹{grossNum.toLocaleString('en-IN')}.00</div>
          <div className="col-span-2 border-l border-gray-300 pl-2">Total Deductions</div>
          <div className="text-right">₹{totalDeductions.toLocaleString('en-IN')}.00</div>
        </div>
      </div>

      {/* Net Pay Summary */}
      <div className="border border-gray-300 mb-6">
        <div className="grid grid-cols-2 p-2 border-b border-gray-100">
          <span className="font-bold">Gross Earnings</span>
          <span className="text-right font-mono">₹{grossNum.toLocaleString('en-IN')}.00</span>
        </div>
        <div className="grid grid-cols-2 p-2 border-b border-gray-100">
          <span className="font-bold">Total Deductions</span>
          <span className="text-right font-mono">(-) ₹{totalDeductions.toLocaleString('en-IN')}.00</span>
        </div>
        <div className="grid grid-cols-2 p-2 bg-gray-50 font-bold text-[13px]">
          <span>Total Net Payable</span>
          <span className="text-right font-mono">₹{netPayNum.toLocaleString('en-IN')}.00</span>
        </div>
      </div>

      {/* Footer Note */}
      <div className="text-center text-gray-500 text-[10px] mt-10">
        -- This document has been automatically generated; therefore, a signature is not required. --
      </div>
    </div>
  )
}
