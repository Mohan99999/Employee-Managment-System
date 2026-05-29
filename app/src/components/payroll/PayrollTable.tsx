import { useState, useMemo } from "react"
import { Checkbox } from "../ui/checkbox"
import { Avatar, AvatarFallback } from "../ui/avatar"
import { PayslipModal } from "./PayslipModal"
import { Skeleton } from "../ui/skeleton"
import type { Dayjs } from "dayjs"
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  RefreshCcw, 
  Download, 
  MoreHorizontal,
  Eye,
  Zap
} from "lucide-react"
import { PageSizeSelector } from "../ui/PageSizeSelector"
import { cn } from "../../lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import { toast } from "sonner"

export interface PayrollEmployee {
  id: string
  payrollId: string
  name: string
  initials: string
  role?: string
  department?: string
  daysWorked: string
  gross: string
  pf: string
  tds: string
  netPay: string
  status: string
  color: string
}

interface PayrollTableProps {
  data: PayrollEmployee[]
  isLoading?: boolean
  selectedIds: string[]
  onSelectionChange: (ids: string[]) => void
  currentDate: Dayjs
  onProcessPayroll?: () => void
  isProcessing?: boolean
  onExportAll?: () => void
  onGenerateSelected?: () => void
  searchQuery: string
  onSearchChange: (val: string) => void
  searchParam: string
  statusFilter: string
  onStatusChange: (val: string) => void
  page: number
  onPageChange: (val: number) => void
  limit: number
  onLimitChange: (val: number) => void
  isMonthEnded?: boolean
}

export function PayrollTable({ 
  data, 
  isLoading, 
  selectedIds, 
  onSelectionChange, 
  currentDate,
  onProcessPayroll,
  isProcessing,
  onExportAll,
  onGenerateSelected,
  searchQuery,
  onSearchChange,
  searchParam,
  statusFilter,
  onStatusChange,
  page,
  onPageChange,
  limit,
  onLimitChange,
  isMonthEnded = true
}: PayrollTableProps) {
  const [previewEmployee, setPreviewEmployee] = useState<PayrollEmployee | null>(null)

  // Filtered Data
  const filteredData = useMemo(() => {
    return data.filter(emp => {
      const nameMatch = emp.name.toLowerCase().includes(searchParam.toLowerCase())
      const idMatch = emp.id.includes(searchParam)
      const matchesSearch = nameMatch || idMatch

      const matchesStatus = statusFilter === "All" || emp.status.toLowerCase() === statusFilter.toLowerCase()

      return matchesSearch && matchesStatus
    })
  }, [data, searchParam, statusFilter])

  // Paginated Data
  const paginatedData = useMemo(() => {
    const start = (page - 1) * limit
    return filteredData.slice(start, start + limit)
  }, [filteredData, page, limit])

  // Totals calculations based on filtered data
  const totals = useMemo(() => {
    let gross = 0
    let pf = 0
    let tds = 0
    let net = 0

    filteredData.forEach(emp => {
      gross += parseFloat(emp.gross.replace(/[^0-9.-]+/g, '')) || 0
      pf += parseFloat(emp.pf.replace(/[^0-9.-]+/g, '')) || 0
      tds += parseFloat(emp.tds.replace(/[^0-9.-]+/g, '')) || 0
      net += parseFloat(emp.netPay.replace(/[^0-9.-]+/g, '')) || 0
    })

    return {
      gross: `₹${Math.round(gross).toLocaleString('en-IN')}`,
      pf: `₹${Math.round(pf).toLocaleString('en-IN')}`,
      tds: `₹${Math.round(tds).toLocaleString('en-IN')}`,
      net: `₹${Math.round(net).toLocaleString('en-IN')}`,
      count: filteredData.length
    }
  }, [filteredData])

  // Checkbox functions
  const isAllSelectedOnPage = paginatedData.length > 0 && paginatedData.every(emp => selectedIds.includes(emp.id))
  
  const handleSelectAllOnPage = (checked: boolean) => {
    if (checked) {
      const pageIds = paginatedData.map(emp => emp.id)
      onSelectionChange([...Array.from(new Set([...selectedIds, ...pageIds]))])
    } else {
      const pageIds = paginatedData.map(emp => emp.id)
      onSelectionChange(selectedIds.filter(id => !pageIds.includes(id)))
    }
  }

  // Get dynamic background for avatar initials
  const getAvatarColor = (idStr: string) => {
    const id = parseInt(idStr) || 0
    const colors = [
      'bg-[#ddead1] text-[#658354]', // Green
      'bg-[#F0FDFA] text-[#0F766E]', // Teal
      'bg-[#ECFDF5] text-[#047857]', // Emerald
      'bg-[#EFF6FF] text-[#1D4ED8]', // Blue
      'bg-[#FDF2F8] text-[#BE185D]', // Pink
      'bg-[#FFF7ED] text-[#C2410C]', // Orange
    ]
    return colors[id % colors.length]
  }

  return (
    <div className="flex-1 min-h-0 border border-[#c7ddb5] rounded-2xl bg-white shadow-sm overflow-hidden flex flex-col mb-3 select-none">
      
      {/* Top Filter & Control Bar */}
      <div className="p-4 border-b border-[#c7ddb5] flex justify-between items-center gap-4 bg-[#ddead1]/20 select-none flex-wrap">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Page Selection Status */}
          <div className="flex items-center gap-2 border border-[#c7ddb5] bg-white px-3.5 h-10 rounded-xl shadow-sm text-[12px] font-bold text-[#102015]">
            <Checkbox 
              id="select-all-page"
              checked={isAllSelectedOnPage}
              onCheckedChange={handleSelectAllOnPage}
              className="border-2 border-[#c7ddb5] size-4 rounded-[4px] data-[state=checked]:bg-[#658354] data-[state=checked]:border-[#658354]"
            />
            <label htmlFor="select-all-page" className="cursor-pointer">
              {selectedIds.length} selected <span className="text-[#64748B]/60 ml-0.5">· of {filteredData.length}</span>
            </label>
          </div>

          {/* Status Dropdown Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="h-10 px-4 border border-[#c7ddb5] shadow-sm rounded-xl bg-white flex items-center gap-2 text-[12px] font-bold text-[#64745F] cursor-pointer hover:bg-[#ddead1]/40 transition-all select-none outline-none min-w-[130px]">
                Status: <span className="text-[#102015] ml-auto">{statusFilter} <span className="text-[#64745F]/60 ml-0.5 text-[9px]">▼</span></span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="border border-[#c7ddb5] shadow-md rounded-xl font-medium bg-white">
              {['All', 'Draft', 'Finalized', 'Paid', 'On Hold'].map((status) => (
                <DropdownMenuItem 
                  key={status} 
                  onClick={() => onStatusChange(status)} 
                  className="cursor-pointer hover:bg-[#ddead1]/40 hover:text-[#87ab69] text-[12px] font-bold text-[#64745F]"
                >
                  {status}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Search bar inside the card */}
          <div className="relative h-10 min-w-[200px] shadow-sm rounded-xl border border-[#c7ddb5] bg-white flex items-center px-3.5">
            <Search className="text-[#64745F]/60 mr-2" size={14} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search employee or ID..."
              className="bg-transparent border-0 outline-none text-[12px] font-semibold text-[#102015] placeholder-[#64745F]/60 w-full"
            />
          </div>
        </div>

        {/* Action buttons inside table card */}
        <div className="flex gap-2 flex-wrap items-center">
          <Button
            variant="outline"
            onClick={onExportAll}
            className="border border-[#c7ddb5] rounded-xl px-3.5 h-10 font-bold text-[12px] bg-white text-[#658354] hover:bg-[#ddead1] transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Download size={14} strokeWidth={2.5} /> Export all PDFs
          </Button>
          <Button
            onClick={() => {
              if (!isMonthEnded) {
                toast.error("Payroll generation unlocks at the end of the month.")
                return
              }
              if (onGenerateSelected) onGenerateSelected()
            }}
            disabled={selectedIds.length === 0 && isMonthEnded}
            className={cn(
              "bg-[#658354] text-white border-0 rounded-xl px-4 h-10 font-bold text-[12px] transition-all flex items-center gap-2 shadow-sm",
              isMonthEnded ? "hover:bg-[#4b6043] cursor-pointer" : "opacity-50 cursor-not-allowed",
              selectedIds.length === 0 && isMonthEnded ? "opacity-50 cursor-not-allowed hover:bg-[#658354]" : ""
            )}
          >
            <Zap size={13} strokeWidth={2.5} fill="white" /> Generate selected ({selectedIds.length})
          </Button>
          <Button
            onClick={onProcessPayroll}
            disabled={isProcessing}
            className="bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl px-4 h-10 font-bold text-[12px] shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCcw size={13} className={cn("stroke-[2.5px]", isProcessing ? 'animate-spin' : '')} />
            {isProcessing ? 'Calculating...' : 'Calculate Payroll'}
          </Button>
        </div>
      </div>

      {/* Scrollable Table View */}
      <div className="flex-1 overflow-auto scrollbar-hide">
        <table className="w-full border-collapse h-full">
          <thead className="sticky top-0 bg-white z-20 shadow-[0_1px_0_0_#c7ddb5]">
            <tr className="bg-[#ddead1] hover:bg-transparent">
              <th className="py-3 px-4 w-[60px] text-center">
                {/* Visual placeholder header */}
              </th>
              <th className="py-3.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39]">
                Employee
              </th>
              <th className="py-3.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">
                Days Worked
              </th>
              <th className="py-3.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">
                Gross
              </th>
              <th className="py-3.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">
                PF / ESI
              </th>
              <th className="py-3.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">
                TDS
              </th>
              <th className="py-3.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">
                Net Pay
              </th>
              <th className="py-3.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5]">
                Status
              </th>
              <th className="py-3.5 px-4 text-center text-[11px] font-bold uppercase tracking-wider text-[#3F6F39] border-l border-[#c7ddb5] w-[140px]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#c7ddb5]/40">
            {isLoading ? (
              Array.from({ length: limit || 5 }).map((_, index) => (
                <tr key={index} className="h-[72px] bg-white border-none">
                  <td className="py-3 px-4 text-center">
                    <Skeleton className="w-4 h-4 rounded-[4px] mx-auto" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                      <div className="flex flex-col gap-1 w-full">
                        <Skeleton className="h-4 w-[60%]" />
                        <Skeleton className="h-2 w-[40%]" />
                      </div>
                    </div>
                  </td>
                  {Array.from({ length: 7 }).map((_, colIndex) => (
                    <td key={colIndex + 2} className="py-3 px-4 border-l border-[#c7ddb5]/40">
                      <Skeleton className={cn("h-5 rounded-md", colIndex === 5 ? "w-[40%]" : colIndex === 6 ? "w-[80%]" : "w-[60%]")} />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginatedData.length > 0 ? (
              paginatedData.map((emp, index) => {
                const empIdCode = `EMP-${String(emp.id).padStart(3, '0')}`
                const isReady = emp.status === 'Ready' || emp.status === 'Finalized' || emp.status === 'Paid'
                const isHold = emp.status === 'On Hold'

                return (
                  <tr 
                    key={emp.id}
                    className={cn(
                      index % 2 === 1 ? "bg-[#ddead1]/10" : "bg-white",
                      "hover:bg-[#ddead1]/30 transition-colors h-[72px] border-none"
                    )}
                  >
                    <td className="py-3 px-4 text-center">
                      <Checkbox 
                        checked={selectedIds.includes(emp.id)}
                        onCheckedChange={(value) => {
                          if (value) {
                            onSelectionChange([...selectedIds, emp.id])
                          } else {
                            onSelectionChange(selectedIds.filter(id => id !== emp.id))
                          }
                        }}
                        className="border-2 border-[#c7ddb5] size-4.5 rounded-[4px] data-[state=checked]:bg-[#658354] data-[state=checked]:border-[#658354]"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8 border border-[#c7ddb5] shadow-sm shrink-0">
                          <AvatarFallback className={cn("font-bold text-[11px] font-outfit", getAvatarColor(emp.id))}>
                            {emp.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-bold text-[13.5px] text-[#102015] font-outfit leading-snug">{emp.name}</span>
                          <span className="text-[11px] text-[#64748B] font-semibold mt-0.5">
                            {empIdCode} {emp.department ? `· ${emp.department}` : emp.role ? `· ${emp.role}` : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[13px] font-bold text-[#102015] font-outfit border-l border-[#c7ddb5]/40">
                      {emp.daysWorked}
                    </td>
                    <td className="py-3 px-4 text-[13px] font-bold text-[#102015] font-outfit border-l border-[#c7ddb5]/40">
                      {emp.gross}
                    </td>
                    <td className="py-3 px-4 text-[13px] font-bold text-[#D95F5F] font-outfit border-l border-[#c7ddb5]/40">
                      -{emp.pf}
                    </td>
                    <td className="py-3 px-4 text-[13px] font-bold text-[#D95F5F] font-outfit border-l border-[#c7ddb5]/40">
                      -{emp.tds}
                    </td>
                    <td className="py-3 px-4 text-[13px] font-extrabold text-[#658354] font-outfit border-l border-[#c7ddb5]/40">
                      {emp.netPay}
                    </td>
                    <td className="py-3 px-4 border-l border-[#c7ddb5]/40">
                      <span 
                        className={cn(
                          "font-bold text-[10px] px-2.5 py-0.5 rounded-full border uppercase tracking-wider inline-block",
                          isReady 
                            ? 'text-[#658354] bg-[#ddead1] border-[#c7ddb5]' 
                            : isHold
                              ? 'text-[#D95F5F] bg-[#FEE2E2] border-[#FEE2E2]/60'
                              : 'text-[#D9A441] bg-[#FEF3C7] border-[#FEF3C7]/60'
                        )}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center border-l border-[#c7ddb5]/40 w-[140px]">
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => setPreviewEmployee(emp)}
                          className="border border-[#c7ddb5] rounded-xl px-3 h-8 font-bold text-[11px] bg-white text-[#658354] hover:bg-[#ddead1] transition-all cursor-pointer shadow-sm"
                        >
                          Preview
                        </button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="border border-[#c7ddb5] rounded-xl w-8 h-8 flex items-center justify-center bg-white text-[#64745F] hover:bg-[#ddead1]/40 transition-all cursor-pointer shadow-sm outline-none">
                              <MoreHorizontal size={14} strokeWidth={2.5} />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="border border-[#c7ddb5] rounded-xl bg-white shadow-md font-bold text-[12px] text-[#64745F]">
                            <DropdownMenuItem 
                              onClick={() => setPreviewEmployee(emp)}
                              className="cursor-pointer hover:bg-[#ddead1]/40 hover:text-[#87ab69] flex items-center gap-2"
                            >
                              <Eye size={13} strokeWidth={2.5} /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => alert(`Direct payslip PDF download triggered for ${emp.name}`)}
                              className="cursor-pointer hover:bg-[#ddead1]/40 hover:text-[#87ab69] flex items-center gap-2"
                            >
                              <Download size={13} strokeWidth={2.5} /> Download PDF
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan={9} className="h-[200px] text-center border-none font-bold text-[#64745F]/70 text-[14px]">
                  No results found matching filters.
                </td>
              </tr>
            )}
            {/* Filler row to push footer to bottom when there are few rows */}
            {!isLoading && paginatedData.length > 0 && paginatedData.length < limit && (
              <tr className="h-full border-none">
                <td colSpan={9} className="border-none"></td>
              </tr>
            )}
          </tbody>
          
          {/* Sticky Summary Totals Footer */}
          {filteredData.length > 0 && (
            <tfoot className="sticky bottom-0 bg-[#EEF7EA] border-t border-[#c7ddb5] z-20 shadow-[0_-1px_0_0_#c7ddb5]">
              <tr className="font-extrabold text-[13px] text-[#102015] h-12">
                <td className="py-3 px-4 text-center">
                  {/* Empty checkbox space */}
                </td>
                <td className="py-3 px-4 font-extrabold font-outfit">
                  Total - {totals.count} slips
                </td>
                <td className="py-3 px-4 border-l border-[#c7ddb5]/40">
                  {/* Empty days worked space */}
                </td>
                <td className="py-3 px-4 border-l border-[#c7ddb5]/40 font-outfit">
                  {totals.gross}
                </td>
                <td className="py-3 px-4 border-l border-[#c7ddb5]/40 text-[#D95F5F] font-outfit">
                  -{totals.pf}
                </td>
                <td className="py-3 px-4 border-l border-[#c7ddb5]/40 text-[#D95F5F] font-outfit">
                  -{totals.tds}
                </td>
                <td className="py-3 px-4 border-l border-[#c7ddb5]/40 text-[#658354] font-outfit">
                  {totals.net}
                </td>
                <td className="py-3 px-4 border-l border-[#c7ddb5]/40">
                  {/* Empty status space */}
                </td>
                <td className="py-3 px-4 border-l border-[#c7ddb5]/40">
                  {/* Empty actions space */}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Pagination Footer controls */}
      {filteredData.length > 0 && (
        <footer className="shrink-0 py-3.5 px-5 flex justify-between items-center border-t border-[#c7ddb5] bg-white rounded-b-2xl select-none">
          <PageSizeSelector value={limit} onChange={(newLimit) => onLimitChange(newLimit)} total={filteredData.length} />
          
          <nav role="navigation" aria-label="pagination" className="flex items-center gap-1.5">
            {/* Previous Page Button */}
            <button
              type="button"
              onClick={() => onPageChange(Math.max(page - 1, 1))}
              disabled={page === 1}
              className="w-9 h-9 rounded-lg border border-[#c7ddb5] bg-white text-[#64745F] flex items-center justify-center transition-all hover:bg-[#ddead1]/20 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer outline-none shadow-sm"
            >
              <ChevronLeft size={16} strokeWidth={2.5} />
            </button>

            {/* Page Numbers */}
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.ceil(filteredData.length / limit) }).map((_, index) => {
                const pageNum = index + 1
                const isActive = pageNum === page
                const totalPages = Math.ceil(filteredData.length / limit)
                
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= page - 1 && pageNum <= page + 1)
                ) {
                  return (
                    <button
                      type="button"
                      key={pageNum}
                      onClick={() => onPageChange(pageNum)}
                      className={cn(
                        "w-9 h-9 rounded-lg flex items-center justify-center font-bold text-[13px] transition-all cursor-pointer outline-none",
                        isActive
                          ? "bg-[#ddead1] text-[#87ab69] border border-[#c7ddb5] shadow-sm font-extrabold hover:bg-[#c7ddb5]"
                          : "text-[#64745F] hover:text-[#87ab69] hover:bg-[#ddead1]/30"
                      )}
                    >
                      {pageNum}
                    </button>
                  )
                }

                if (pageNum === 2 || pageNum === totalPages - 1) {
                  return (
                    <span
                      key={pageNum}
                      className="w-9 h-9 flex items-center justify-center font-bold text-[13px] text-[#64745F]/60 select-none"
                    >
                      ...
                    </span>
                  )
                }

                return null
              })}
            </div>

            {/* Next Page Button */}
            <button
              type="button"
              onClick={() => onPageChange(Math.min(page + 1, Math.ceil(filteredData.length / limit)))}
              disabled={page === Math.ceil(filteredData.length / limit) || Math.ceil(filteredData.length / limit) === 0}
              className="w-9 h-9 rounded-lg border border-[#c7ddb5] bg-white text-[#64745F] flex items-center justify-center transition-all hover:bg-[#ddead1]/20 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer outline-none shadow-sm"
            >
              <ChevronRight size={16} strokeWidth={2.5} />
            </button>
          </nav>
        </footer>
      )}

      {/* Preview Payslip Modal */}
      <PayslipModal 
        isOpen={!!previewEmployee}
        onClose={() => setPreviewEmployee(null)}
        employee={previewEmployee}
        currentDate={currentDate}
      />
    </div>
  )
}
