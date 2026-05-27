import type { ColumnDef, SortingState, OnChangeFn, PaginationState } from "@tanstack/react-table"
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  getPaginationRowModel,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table"
import { Button } from "./button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "../../lib/utils"
import { PageSizeSelector } from "./PageSizeSelector"
import { Skeleton } from "./skeleton"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  onRowClick?: (row: TData) => void
  noResultsMessage?: React.ReactNode
  rowSelection?: Record<string, boolean>
  onRowSelectionChange?: (updater: any) => void
  
  // Sorting & Pagination Props for Global Use
  sorting?: SortingState
  onSortingChange?: OnChangeFn<SortingState>
  manualSorting?: boolean
  pagination?: PaginationState
  onPaginationChange?: OnChangeFn<PaginationState>
  pageCount?: number
  isLoading?: boolean
  meta?: any

  // Custom Query-based Pagination & Limit Props
  page?: number
  limit?: number
  total?: number
  onPageChange?: (page: number) => void
  onLimitChange?: (limit: number) => void
}

export function DataTable<TData, TValue>({
  columns,
  data,
  onRowClick,
  noResultsMessage = "No results found.",
  rowSelection,
  onRowSelectionChange,
  sorting,
  onSortingChange,
  manualSorting,
  pagination,
  onPaginationChange,
  pageCount,
  isLoading,
  meta,
  page,
  limit,
  total,
  onPageChange,
  onLimitChange,
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    state: {
      rowSelection,
      ...(sorting ? { sorting } : {}),
      ...(pagination ? { pagination } : {}),
    },
    onRowSelectionChange,
    onSortingChange,
    onPaginationChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    pageCount: pageCount,
    manualPagination: pageCount !== undefined,
    manualSorting: manualSorting,
    meta: meta,
  })

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#c7ddb5] rounded-xl shadow-sm">
      <div className="overflow-auto flex-1 scrollbar-hide">
        <Table className="w-full">
          <TableHeader className="sticky top-0 bg-[#ddead1] z-10 select-none border-b border-[#c7ddb5]">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent border-none">
                {headerGroup.headers.map((header, index) => {
                  return (
                    <TableHead 
                      key={header.id} 
                      className={`py-3.5 px-4 text-[12px] font-bold uppercase tracking-wider text-[#3F6F39] h-auto transition-colors ${index !== headerGroup.headers.length - 1 ? 'border-r border-[#c7ddb5]' : 'border-none'} ${header.column.getCanSort() ? 'cursor-pointer hover:bg-[#ddead1]/60' : ''}`}
                      onClick={header.column.getToggleSortingHandler()}
                      style={{ width: header.getSize() !== 150 ? header.getSize() : undefined }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                        {header.column.getCanSort() && (
                          <span className="text-[#3F6F39]/70 text-[12px]">↕</span>
                        )}
                      </div>
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className="divide-y divide-[#c7ddb5]/40">
            {isLoading ? (
              Array.from({ length: limit || 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent border-none bg-white h-[72px]">
                  {columns.map((_, colIndex) => (
                    <TableCell key={colIndex} className="py-3 px-4">
                      <Skeleton className={cn("h-6 rounded-md", colIndex === 0 ? "w-full" : colIndex === columns.length - 1 ? "w-[40%]" : "w-[75%]")} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, rowIndex) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={cn(
                    rowIndex % 2 === 1 ? "bg-[#ddead1]/20" : "bg-white",
                    "hover:bg-[#ddead1]/30 transition-colors group border-none h-[72px]"
                  )}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3 px-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-[200px] text-center border-none font-medium text-lg text-[#64745F]">
                  {noResultsMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      {page && limit && total !== undefined && onPageChange && onLimitChange ? (
        <footer className="shrink-0 py-3.5 px-5 flex justify-between items-center border-t border-[#c7ddb5] bg-white rounded-b-xl">
          <PageSizeSelector value={limit} onChange={onLimitChange} total={total} />
          
          <nav role="navigation" aria-label="pagination" className="flex items-center gap-1.5">
            {/* Previous Page Button */}
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="w-9 h-9 rounded-lg border border-[#c7ddb5] bg-white text-[#64745F] flex items-center justify-center transition-all hover:bg-[#ddead1]/20 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft size={16} strokeWidth={2.5} />
            </button>

            {/* Page Numbers */}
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

            {/* Next Page Button */}
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page === Math.ceil(total / limit) || Math.ceil(total / limit) === 0}
              className="w-9 h-9 rounded-lg border border-[#c7ddb5] bg-white text-[#64745F] flex items-center justify-center transition-all hover:bg-[#ddead1]/20 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight size={16} strokeWidth={2.5} />
            </button>
          </nav>
        </footer>
      ) : pagination ? (
        <footer className="shrink-0 py-3 px-4 flex justify-between items-center border-t border-[#c7ddb5] bg-white rounded-b-xl">
          <div className="text-[12px] font-bold italic text-[#64745F]">
            Page <span className="text-[#102315]">{table.getState().pagination.pageIndex + 1}</span> of <span className="text-[#102315]">{table.getPageCount()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="w-8 h-8 rounded-full border-2 border-black bg-white hover:bg-black/5 shadow-[2px_2px_0px_black] active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-50"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft size={16} strokeWidth={3} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-8 h-8 rounded-full border-2 border-black bg-white hover:bg-black/5 shadow-[2px_2px_0px_black] active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-50"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ChevronRight size={16} strokeWidth={3} />
            </Button>
          </div>
        </footer>
      ) : null}
    </div>
  )
}
