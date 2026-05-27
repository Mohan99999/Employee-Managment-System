import { Link } from '@tanstack/react-router'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { ArrowRight } from 'lucide-react'
import type { Employee } from '../../types/employee.types'

interface EmployeeCardProps {
  employee: Employee
}

export function EmployeeCard({ employee }: EmployeeCardProps) {
  const statusConfig: Record<string, { bg: string, text: string, dot: string, label: string }> = {
    Active: { bg: 'bg-[#E2ECE0]', text: 'text-[#2D5A27]', dot: 'bg-[#2D5A27]', label: 'Active' },
    'On Leave': { bg: 'bg-[#FEF3C7]', text: 'text-[#D97706]', dot: 'bg-[#D97706]', label: 'On leave' },
    Resigned: { bg: 'bg-[#FEE2E2]', text: 'text-[#DC2626]', dot: 'bg-[#DC2626]', label: 'Resigned' }
  }
  const config = statusConfig[employee.status] || statusConfig['Active']

  return (
    <Link
      to="/employee/viewprofile/$employeeId"
      params={{ employeeId: employee.id }}
      className="bg-white border border-[#E2ECE0] rounded-2xl p-4 flex flex-col shadow-sm hover:shadow-md transition-all group cursor-pointer"
    >
      <div className="flex items-start gap-3 mb-4">
        <Avatar className="w-12 h-12 border-none shrink-0 rounded-full">
          <AvatarFallback className="font-bold text-[14px] text-white" style={{ background: employee.color }}>
            {employee.avatar}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-[16px] text-[#1C2E24] leading-tight truncate group-hover:text-[#2D5A27] transition-colors">
            {employee.name}
          </h4>
          <span className="text-[12px] font-medium text-[#4E5D52] block mt-0.5">
            {employee.id}
          </span>
        </div>
      </div>

      <div className="mb-4">
        <span className="font-medium text-[14px] text-[#4E5D52] block mb-1.5">
          {employee.role}
        </span>
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4E5D52]">
          <span>{employee.department}</span>
          <span>·</span>
          <span className="text-[#1C2E24]">{employee.salary}</span>
        </div>
      </div>

      <div className="mt-auto flex justify-between items-end">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${config.bg}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
          <span className={`text-[12px] font-bold ${config.text}`}>{config.label}</span>
        </div>
        <div className="flex items-center gap-1 text-[12px] font-medium text-[#64748B] group-hover:text-[#2D5A27] transition-colors">
          View profile <ArrowRight size={14} />
        </div>
      </div>
    </Link>
  )
}
