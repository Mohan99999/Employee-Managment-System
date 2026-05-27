import { memo, useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { createColumnHelper  } from '@tanstack/react-table'
import type {SortingState} from '@tanstack/react-table';
import { MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { Checkbox } from '../ui/checkbox'
import { DataTable } from '../ui/data-table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'
import { PageSizeSelector } from '../ui/PageSizeSelector'
import type { Employee, EmployeeViewMode } from '../../types/employee.types'
import { NoResults } from '../ui/NoResults'
import { useDeleteEmployee } from '../../queries/employees.queries'
import { EmployeeCard } from './EmployeeCard'

const columnHelper = createColumnHelper<Employee>()

const columns = [
  columnHelper.display({
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
        className="border-[#c7ddb5] rounded-[6px] data-[state=checked]:bg-[#87ab69] data-[state=checked]:border-[#87ab69] data-checked:bg-[#87ab69] data-checked:border-[#87ab69]"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="border-[#c7ddb5] rounded-[6px] data-[state=checked]:bg-[#87ab69] data-[state=checked]:border-[#87ab69] data-checked:bg-[#87ab69] data-checked:border-[#87ab69]"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  }),
  columnHelper.accessor('name', {
    header: 'EMPLOYEE NAME',
    size: 160,
    cell: (info) => (
      <div className="flex items-center gap-3 py-0.5">
        <Avatar className="w-8 h-8 border-none shrink-0 rounded-full">
          <AvatarFallback className="font-bold text-[12px]" style={{ backgroundColor: `${info.row.original.color || '#64745F'}20`, color: info.row.original.color || '#64745F' }}>
            {info.row.original.avatar}
          </AvatarFallback>
        </Avatar>
        <Link
          to="/employee/viewprofile/$employeeId"
          params={{ employeeId: info.row.original.id }}
          className="font-bold text-[13px] text-[#102315] hover:text-[#87ab69] transition-colors truncate"
        >
          {info.getValue()}
        </Link>
      </div>
    ),
  }),
  columnHelper.accessor('email', {
    header: 'EMAIL ADDRESS',
    size: 190,
    cell: (info) => {
      const email = info.getValue() || info.row.original.email;
      return <span className="text-[13px] font-medium text-[#64745F] hover:text-[#87ab69] hover:underline cursor-pointer">{email}</span>
    },
  }),
  columnHelper.accessor('id', {
    header: 'EMPLOYEE ID',
    size: 60,
    cell: (info) => <span className="text-[13px] text-[#64745F] font-medium hover:text-[#87ab69] hover:underline cursor-pointer">{info.getValue()}</span>,
  }),
  columnHelper.accessor('role', {
    header: 'ROLE',
    size: 100,
    cell: (info) => <span className="text-[13px] text-[#102315] font-medium">{info.getValue()}</span>,
  }),
  columnHelper.accessor('department', {
    header: 'DEPARTMENT',
    size: 110,
    cell: (info) => <span className="text-[13px] text-[#102315] font-medium">{info.getValue()}</span>,
  }),
  columnHelper.accessor('salary', {
    header: 'SALARY',
    size: 85,
    cell: (info) => <span className="text-[13px] text-[#102315] font-medium">{info.getValue()}</span>,
  }),
  columnHelper.accessor('status', {
    header: 'STATUS',
    size: 90,
    cell: (info) => {
      const rawStatus = info.getValue() as string | undefined;
      const status = (rawStatus || 'active').toLowerCase();
      const isLeave = status === 'onleave' || status === 'on leave';
      const isResigned = status === 'resigned';

      let bg = 'bg-[#ddead1]';
      let text = 'text-[#87ab69]';
      let label = 'Active';

      if (isLeave) {
        bg = 'bg-[#FEF3C7]';
        text = 'text-[#D9A441]';
        label = 'On Leave';
      } else if (isResigned) {
        bg = 'bg-[#FEE2E2]';
        text = 'text-[#D95F5F]';
        label = 'Resigned';
      }

      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-bold ${bg} ${text}`}>
          {label}
        </span>
      )
    },
  }),
  columnHelper.accessor('joined', {
    header: 'JOINED',
    size: 95,
    cell: (info) => <span className="text-[13px] text-[#102315] font-medium">{info.getValue()}</span>,
  }),
  columnHelper.display({
    id: "actions",
    header: "ACTIONS",
    size: 50,
    cell: (info) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
          <Button variant="outline" className="h-7 w-9 p-0 border-[#c7ddb5] text-[#64745F] shadow-sm rounded-lg hover:bg-[#ddead1]/60 hover:text-[#87ab69]">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="border border-[#c7ddb5] shadow-md rounded-xl font-medium bg-white">
          <DropdownMenuItem className="cursor-pointer hover:bg-[#F8FAFC] text-[13px]" asChild>
            <Link
              to="/employee/viewprofile/$employeeId"
              params={{ employeeId: info.row.original.id }}
              onClick={(e) => e.stopPropagation()}
            >
              View details
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer hover:bg-[#F8FAFC] text-[13px]" asChild>
            <Link
              to="/employee/edit/$employeeId"
              params={{ employeeId: info.row.original.id }}
              onClick={(e) => e.stopPropagation()}
            >
              Edit employee
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-[#E2E8F0]" />
          <DropdownMenuItem
            className="text-red-600 cursor-pointer hover:bg-red-50 text-[13px]"
            onClick={(e) => {
              e.stopPropagation()
              const meta = info.table.options.meta as any
              meta?.deleteEmployee(info.row.original.id)
            }}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  }),
];

interface EmployeeDataGridProps {
  searchQuery: string
  viewMode: EmployeeViewMode
  sorting: SortingState
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>
  rowSelection: Record<string, boolean>
  setRowSelection: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  clearFilters: () => void
  navigate: any
  employees: Employee[]
  isLoading: boolean
  page: number
  total: number
  limit: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
}

export const EmployeeDataGrid = memo(({
  searchQuery,
  viewMode,
  sorting,
  setSorting,
  rowSelection,
  setRowSelection,
  clearFilters,
  navigate: _,
  employees = [],
  isLoading,
  page,
  total,
  limit,
  onPageChange,
  onLimitChange
}: EmployeeDataGridProps) => {
  const deleteMutation = useDeleteEmployee()

  const filteredEmployees = useMemo(() => {
    return [...employees].sort((a: Employee, b: Employee) => {
      if (!sorting.length) return 0;
      const { id: sortBy, desc } = sorting[0];
      let comparison = 0
      if (sortBy === 'name') comparison = (a.name || '').localeCompare(b.name || '')
      else if (sortBy === 'salary') {
        const valA = parseInt((a.salary || '').replace(/[^\d]/g, '')) || 0
        const valB = parseInt((b.salary || '').replace(/[^\d]/g, '')) || 0
        comparison = valA - valB
      } else if (sortBy === 'joined') {
        comparison = new Date(a.joined).getTime() - new Date(b.joined).getTime()
      }
      return desc ? -comparison : comparison
    })
  }, [employees, searchQuery, sorting]);

  return (
    <>
      <div className="flex-1 min-h-0 flex flex-col mt-2">
        {viewMode === 'table' ? (
          <DataTable<Employee, any>
            columns={columns}
            data={filteredEmployees}
            meta={{
              deleteEmployee: (id: string) => {
                const confirmDelete = window.confirm("Are you sure you want to delete this employee?")
                if (!confirmDelete) return
                deleteMutation.mutate(id)
              }
            }}
            noResultsMessage={<NoResults onClear={clearFilters} />}
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            sorting={sorting}
            onSortingChange={setSorting}
            manualSorting={true}
            isLoading={isLoading}
            page={page}
            limit={limit}
            total={total}
            onPageChange={onPageChange}
            onLimitChange={onLimitChange}
          />
        ) : (
          <>
            <div className="flex-1 overflow-y-auto scrollbar-hide pr-2">
              {filteredEmployees.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {filteredEmployees.map((emp: Employee) => (
                    <EmployeeCard key={emp.id} employee={emp} />
                  ))}
                </div>
              ) : (
                <NoResults onClear={clearFilters} />
              )}
            </div>

            {/* Footer / Pagination for Card View */}
            <footer className="shrink-0 py-4 mt-2 flex justify-between items-center border-t border-[#c7ddb5]">
              <PageSizeSelector value={limit} onChange={onLimitChange} total={total} />

              <nav role="navigation" aria-label="pagination" className="flex items-center gap-1.5">
                <button
                  onClick={() => onPageChange(page - 1)}
                  disabled={page === 1}
                  className="w-9 h-9 rounded-lg border border-[#c7ddb5] bg-white text-[#64745F] flex items-center justify-center transition-all hover:bg-[#ddead1]/20 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft size={16} strokeWidth={2.5} />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.ceil(total / limit) }).map((_, index) => {
                    const pageNum = index + 1
                    const isActive = pageNum === page
                    const totalPages = Math.ceil(total / limit)

                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= page - 1 && pageNum <= page + 1)
                    ) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => onPageChange(pageNum)}
                          className={cn(
                            "w-9 h-9 rounded-lg flex items-center justify-center font-bold text-[13px] transition-all cursor-pointer",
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

                <button
                  onClick={() => onPageChange(page + 1)}
                  disabled={page === Math.ceil(total / limit) || Math.ceil(total / limit) === 0}
                  className="w-9 h-9 rounded-lg border border-[#c7ddb5] bg-white text-[#64745F] flex items-center justify-center transition-all hover:bg-[#ddead1]/20 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronRight size={16} strokeWidth={2.5} />
                </button>
              </nav>
            </footer>
          </>
        )}
      </div>
    </>
  )
})
