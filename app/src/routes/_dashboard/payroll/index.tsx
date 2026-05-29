import { createFileRoute } from '@tanstack/react-router'
import { PayrollStats } from '../../../components/payroll/PayrollStats'
import { PayrollTable } from '../../../components/payroll/PayrollTable'
import { usePayroll, useGeneratePayroll, useUpdatePayrollStatus } from '../../../queries/payroll.queries'
import { useMemo, useState, useRef, useEffect } from 'react'
import { useDebounce } from '../../../hooks/useDebounce'
import dayjs from 'dayjs'
import type { jsPDF } from 'jspdf'
import { generatePayslipPdf } from '../../../components/payroll/payrollPdf'

export const Route = createFileRoute('/_dashboard/payroll/')({
  validateSearch: (search: Record<string, unknown>): { search?: string, status?: string, page?: number, limit?: number } => {
    return {
      search: search.search as string | undefined,
      status: search.status as string | undefined,
      page: search.page ? Number(search.page) : 1,
      limit: search.limit ? Number(search.limit) : 10
    }
  },
  component: PayrollPage,
})

function PayrollPage() {
  const navigate = Route.useNavigate()
  const { search: searchParam = '', status: statusParam = 'All', page: pageParam = 1, limit: limitParam = 10 } = Route.useSearch()

  const [currentDate, setCurrentDate] = useState(dayjs())

  // Check if the viewed month is strictly in the past compared to the real current date
  const isMonthEnded = currentDate.endOf('month').isBefore(dayjs());

  const monthParam = currentDate.format('MM')
  const yearParam = currentDate.format('YYYY')

  const { data: payrollData, isLoading: isLoadingPayroll } = usePayroll(monthParam, yearParam)
  const { mutate: generatePayrollMutate, isPending: isGenerating } = useGeneratePayroll()

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [generatedIds, setGeneratedIds] = useState<string[]>([])
  const generatedPdfs = useRef<Record<string, jsPDF>>({})

  const [searchQuery, setSearchQuery] = useState(searchParam)

  useEffect(() => {
    setSearchQuery(searchParam)
  }, [searchParam])

  const debouncedSearch = useDebounce(searchQuery, 300)

  useEffect(() => {
    navigate({ search: (old: any) => ({ ...old, search: debouncedSearch || undefined, page: 1 }) })
  }, [debouncedSearch, navigate])

  const tableData = useMemo(() => {
    if (!payrollData) return []
    return payrollData.map((record: any) => {
      const initials = typeof record.name === 'string' ? record.name.split(' ').map((n: string) => n ? n[0] : '').join('').toUpperCase() : ''

      return {
        id: record.employeeId.toString(),
        payrollId: record.id.toString(),
        name: record.name,
        initials,
        role: record.role,
        department: record.department,
        daysWorked: `${record.daysWorked} / ${record.totalWorkingDays}`,
        gross: `₹${Math.round(record.grossSalary).toLocaleString('en-IN')}`,
        pf: `₹${Math.round(record.pf).toLocaleString('en-IN')}`,
        tds: `₹${Math.round(record.tds).toLocaleString('en-IN')}`,
        netPay: `₹${Math.round(record.netSalary).toLocaleString('en-IN')}`,
        status: generatedIds.includes(record.employeeId.toString()) ? 'Ready' : (record.status.charAt(0).toUpperCase() + record.status.slice(1)),
        color: 'bg-[#FFD54F]' // Fallback color
      }
    })
  }, [payrollData, generatedIds])

  const { mutate: updateStatusMutate } = useUpdatePayrollStatus()

  const handleGenerate = async (idsToGenerate: string[]) => {
    if (idsToGenerate.length === 0) return

    const generated: string[] = []

    for (const id of idsToGenerate) {
      const emp = tableData.find((e: any) => e.id === id)
      if (!emp) continue

      try {
        const doc = generatePayslipPdf(emp, currentDate)
        generatedPdfs.current[id] = doc
        generated.push(id)
      } catch (error) {
        console.error(`Failed to generate PDF for ${emp.name}`, error)
      }
    }

    if (generated.length > 0) {
      setGeneratedIds(prev => [...prev, ...generated])
      // Sync with database to mark as finalized
      updateStatusMutate({ ids: generated, status: 'finalized' })
    }
  }

  const handleExportAll = () => {
    const ids = Object.keys(generatedPdfs.current)
    if (ids.length === 0) {
      alert("No PDFs generated yet!")
      return
    }

    ids.forEach(id => {
      const doc = generatedPdfs.current[id]
      const emp = tableData.find((e: any) => e.id === id)
      if (emp) {
        doc.save(`payslip_${emp.name.replace(/\s+/g, '_')}_${currentDate.format('YYYY_MM')}.pdf`)
      }
    })
  }

  const totals = useMemo(() => {
    const totalGross = tableData.reduce((sum: number, emp: any) => sum + (parseFloat(emp.gross.replace(/[^0-9.-]+/g, '')) || 0), 0)
    const totalNet = tableData.reduce((sum: number, emp: any) => sum + (parseFloat(emp.netPay.replace(/[^0-9.-]+/g, '')) || 0), 0)
    const totalDeductions = totalGross - totalNet

    return {
      totalGross: `₹${Math.round(totalGross).toLocaleString('en-IN')}`,
      totalNet: `₹${Math.round(totalNet).toLocaleString('en-IN')}`,
      totalDeductions: `₹${Math.round(totalDeductions).toLocaleString('en-IN')}`,
      employeeCount: tableData.length
    }
  }, [tableData])

  return (
    <main className="flex-1 flex flex-col p-4 gap-2 overflow-hidden bg-[#f2f6ee]">
      <PayrollStats
        currentDate={currentDate}
        onPrevMonth={() => setCurrentDate(prev => prev.subtract(1, 'month'))}
        onNextMonth={() => setCurrentDate(prev => prev.add(1, 'month'))}
        totalGross={totals.totalGross}
        totalNet={totals.totalNet}
        totalDeductions={totals.totalDeductions}
        employeeCount={totals.employeeCount}
      />
      <PayrollTable
        data={tableData}
        isLoading={isLoadingPayroll}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        currentDate={currentDate}
        onProcessPayroll={() => generatePayrollMutate({ month: monthParam, year: yearParam })}
        isProcessing={isGenerating}
        onExportAll={handleExportAll}
        onGenerateSelected={() => handleGenerate(selectedIds)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchParam={searchParam}
        statusFilter={statusParam}
        onStatusChange={(status) => navigate({ search: (old: any) => ({ ...old, status, page: 1 }) })}
        page={pageParam}
        onPageChange={(page) => navigate({ search: (old: any) => ({ ...old, page }) })}
        limit={limitParam}
        onLimitChange={(limit) => navigate({ search: (old: any) => ({ ...old, limit, page: 1 }) })}
        isMonthEnded={isMonthEnded}
      />
    </main>
  )
}
