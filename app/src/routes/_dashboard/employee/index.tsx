import { createFileRoute } from '@tanstack/react-router'
import { Button } from "../../../components/ui/button"
import { StatCard } from "../../../components/ui/StatCard"
import { SelectDropdown } from "../../../components/ui/SelectDropdown"
import { ViewToggle } from "../../../components/ui/ViewToggle"
import {
  Plus,
  Users,
  CheckCircle2,
  CalendarDays,
  LogOut
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { SearchBar } from '../../../components/ui/SearchBar'

import type { SortingState } from '@tanstack/react-table'

import type { EmployeeFilters, EmployeeViewMode } from '../../../types/employee.types'
import { useDebounce } from '../../../hooks/useDebounce'
import { EmployeeDataGrid } from '../../../components/employee/EmployeeDataGrid'
import { useEmployees } from '../../../queries/employees.queries'
import { keepPreviousData } from '@tanstack/react-query'
import { AddEmployeeDrawer } from '../../../components/employee/AddEmployeeDrawer'

export const Route = createFileRoute('/_dashboard/employee/')({
  validateSearch: (search: Record<string, unknown>): EmployeeFilters => {
    const dept = search.department as string | undefined
    const stat = search.status as string | undefined
    const view = search.view as EmployeeViewMode | undefined
    const q = search.search as string | undefined
    const action = search.action as string | undefined
    return {
      department: dept === 'All' ? undefined : dept,
      status: stat === 'All' ? undefined : stat,
      view: view,
      search: q,
      action: action,
      page: search.page ? Number(search.page) : 1,
      limit: search.limit ? Number(search.limit) : 10
    }
  },
  component: EmployeesPage,
  head: () => ({
    meta: [{ title: 'Employees | EMS Admin' }],
  }),
})



function EmployeesPage() {
  const navigate = Route.useNavigate()
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})
  const { department: deptFilter = 'All', status: statusFilter = 'All', view: viewMode = 'table', search: searchParam = '', action, page: pageParam = 1, limit: limitParam = 10 } = Route.useSearch()
  const [searchQuery, setSearchQuery] = useState(searchParam)

  const { data, isLoading } = useEmployees({ department: deptFilter, status: statusFilter, search: searchParam, page: pageParam, limit: limitParam }, {
    enabled: typeof window !== 'undefined' && !!localStorage.getItem('accessToken'),
    placeholderData: keepPreviousData,
    select: (data: { employees: any[], total: number, statusCounts?: Record<string, number> }) => ({
      employees: data.employees.map(emp => ({
        id: emp.id,
        name: emp.name,
        email: emp.email,
        role: emp.role,
        department: emp.department,
        salary: emp.salary,
        status: emp.status,
        joined: emp.joined,
        avatar: emp.avatar,
        color: emp.color
      })),
      total: data.total,
      statusCounts: data.statusCounts
    })
  }) as any

  const employees = data?.employees || []
  const totalEmployees = data?.total || 0

  useEffect(() => {
    setSearchQuery(searchParam)
  }, [searchParam])

  const debouncedSearch = useDebounce(searchQuery, 300)

  useEffect(() => {
    navigate({ search: (old: any) => ({ ...old, search: debouncedSearch || undefined }) })
  }, [debouncedSearch, navigate])

  const setDeptFilter = (dept: string) => {
    navigate({ search: (old: any) => ({ ...old, department: dept === 'All' ? undefined : dept }) })
  }

  const setStatusFilter = (status: string) => {
    navigate({ search: (old: any) => ({ ...old, status: status === 'All' ? undefined : status }) })
  }
  const [sorting, setSorting] = useState<SortingState>([])

  const clearFilters = () => {
    setSearchQuery('')
    setStatusFilter('All')
    setDeptFilter('All')
    setSorting([{ id: 'name', desc: false }])
  }


  const handleExportSelected = () => {
    const selectedIndices = Object.keys(rowSelection).filter((k: any) => rowSelection[k]).map(Number)
    const selectedEmployees = selectedIndices.map(index => employees[index]).filter(Boolean)

    if (selectedEmployees.length === 0) return

    const confirmExport = window.confirm(`Are you sure you want to export ${selectedEmployees.length} selected employees?`)
    if (!confirmExport) return

    const headers = Object.keys(selectedEmployees[0]).join(",")
    const rows = selectedEmployees.map(row =>
      Object.values(row)
        .map(val => {
          const str = String(val).replace(/"/g, '""')
          return `"${str}"`
        })
        .join(",")
    ).join("\n")

    const csvContent = `${headers}\n${rows}`
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "selected_employees.csv")
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <main className="flex-1 flex flex-col p-4 gap-4 overflow-hidden bg-[#f2f6ee]">
      {/* Header Section */}
      <header className="shrink-0 flex flex-col gap-3">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full shrink-0">
          <StatCard
            title="Total Employees"
            value={totalEmployees}
            icon={Users}
            colorClass="text-[#658354]"
            bgClass="bg-[#c7ddb5]"
          />
          <StatCard
            title="Active"
            value={data?.statusCounts?.active || 0}
            icon={CheckCircle2}
            colorClass="text-[#658354]"
            bgClass="bg-[#c7ddb5]"
          />
          <StatCard
            title="On Leave"
            value={data?.statusCounts?.['on leave'] || data?.statusCounts?.['on_leave'] || 0}
            icon={CalendarDays}
            colorClass="text-[#D9A441]"
            bgClass="bg-[#FEF3C7]"
          />
          <StatCard
            title="Resigned"
            value={data?.statusCounts?.resigned || 0}
            icon={LogOut}
            colorClass="text-[#D95F5F]"
            bgClass="bg-[#FEE2E2]"
          />
        </div>

        {/* Filters & Actions Grid */}
        <div className="flex justify-between items-center w-full gap-3 mt-1">
          {/* Left Side: Filters */}
          <div className="flex items-center gap-2">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by name, ID, or role..."
              className="h-10 w-[220px] bg-white border border-[#c7ddb5] shadow-sm text-[13px] rounded-xl"
            />

            <SelectDropdown
              label="Department"
              value={deptFilter}
              options={['All', 'Engineering', 'Design', 'Sales', 'HR', 'Finance']}
              onChange={setDeptFilter}
              minWidthClass="min-w-[140px]"
            />

            <SelectDropdown
              label="Status"
              value={statusFilter}
              options={['All', 'Active', 'On Leave', 'Resigned']}
              onChange={setStatusFilter}
              minWidthClass="min-w-[120px]"
            />


          </div>

          {/* Right Side: Actions */}
          <div className="flex items-center gap-4 shrink-0">
            <ViewToggle
              viewMode={viewMode}
              onChange={(view) => navigate({ search: (old: any) => ({ ...old, view }) })}
            />



            <Button
              onClick={() => navigate({ search: (prev: any) => ({ ...prev, action: 'add' }) })}
              className="bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl px-5 h-10 font-bold text-[13px] shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus size={16} strokeWidth={3} /> Add employee
            </Button>
          </div>
        </div>
      </header>

      {/* Bulk Actions Bar */}
      {Object.keys(rowSelection).length > 0 && (
        <div className="bg-white rounded-t-2xl border border-[#c7ddb5] border-b-0 px-5 py-3 flex items-center justify-between shadow-sm shrink-0">
          <div className="text-[13px] font-bold text-[#102315]">
            {Object.keys(rowSelection).length} selected
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportSelected}
              className="px-4 h-8 border border-[#c7ddb5] rounded-lg bg-white text-[12px] font-bold text-[#64745F] hover:bg-[#ddead1]/30 cursor-pointer"
            >
              Export selected
            </button>
          </div>
        </div>
      )}

      <EmployeeDataGrid
        searchQuery={searchParam}
        viewMode={viewMode}
        sorting={sorting}
        setSorting={setSorting}
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
        clearFilters={clearFilters}
        navigate={navigate}
        employees={employees}
        isLoading={isLoading}
        page={pageParam}
        total={totalEmployees}
        limit={limitParam}
        onPageChange={(newPage) => navigate({ search: (old: any) => ({ ...old, page: newPage }) })}
        onLimitChange={(newLimit) => navigate({ search: (old: any) => ({ ...old, limit: newLimit, page: 1 }) })}
      />

      <AddEmployeeDrawer
        isOpen={action === 'add'}
        onClose={() => navigate({ search: (prev: any) => ({ ...prev, action: undefined }) })}
      />
    </main>
  )
}
