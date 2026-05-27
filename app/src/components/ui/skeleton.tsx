import { cn } from "../../lib/utils"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[#c7ddb5]", className)}
      {...props}
    />
  )
}

interface TableSkeletonProps {
  columns: number
  rows?: number
  className?: string
}

function TableSkeleton({ columns, rows = 5, className }: TableSkeletonProps) {
  return (
    <div className={cn("w-full overflow-hidden rounded-[18px] border border-[#c7ddb5] bg-white", className)}>
      <Table>
        <TableHeader>
          <TableRow className="bg-[#f2f6ee] hover:bg-[#f2f6ee]">
            {Array.from({ length: columns }).map((_, i) => (
              <TableHead key={i}>
                <Skeleton className="h-4 w-20" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <TableCell key={colIndex}>
                  <Skeleton 
                    className={cn(
                      "h-4",
                      // Vary the widths slightly to look more natural
                      colIndex === 0 ? "w-[60%]" : 
                      colIndex === columns - 1 ? "w-[40%]" : 
                      "w-[80%]"
                    )} 
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { Skeleton, TableSkeleton }
