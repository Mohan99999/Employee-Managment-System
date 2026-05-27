import { createFileRoute, Link } from '@tanstack/react-router'
import { useEmployee } from '../../../queries/employees.queries'
import { useAttendanceSummary } from '../../../queries/attendance.queries'
import { Button } from "../../../components/ui/button"
import { Avatar, AvatarFallback } from "../../../components/ui/avatar"
import { Badge } from "../../../components/ui/badge"
import { Edit2, Mail, Phone, CalendarDays, Briefcase, ChevronLeft } from 'lucide-react'
import { Skeleton } from "../../../components/ui/skeleton"

export const Route = createFileRoute('/_dashboard/employee/viewprofile/$employeeId')({
  component: EmployeeProfilePage,
})

function EmployeeProfilePage() {
  const { employeeId } = Route.useParams()
  const { data, isLoading } = useEmployee(employeeId)
  const employee = data as any

  const today = new Date()
  const currentYear = today.getFullYear().toString()
  const currentMonth = (today.getMonth() + 1).toString()
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const currentMonthName = monthNames[today.getMonth()]

  const { data: summaryData } = useAttendanceSummary(employeeId, currentYear, currentMonth)

  if (isLoading) {
    return (
      <main className="flex-1 flex flex-col p-4 gap-4 overflow-hidden bg-[#f2f6ee] font-outfit">
        <header className="shrink-0 mb-6 flex justify-between items-start">
          <div>
            <Skeleton className="h-3 w-40 mb-2" />
            <Skeleton className="h-8 w-64" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-32 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
          <div className="w-full lg:w-[280px] shrink-0">
            <Skeleton className="h-[400px] w-full rounded-[20px] bg-white border border-[#c7ddb5]" />
          </div>
          <div className="flex-1 flex flex-col gap-4">
            <Skeleton className="h-10 w-[400px] rounded-xl bg-white border border-[#c7ddb5]" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Skeleton className="h-[120px] rounded-2xl bg-white border border-[#c7ddb5]" />
              <Skeleton className="h-[120px] rounded-2xl bg-white border border-[#c7ddb5]" />
              <Skeleton className="h-[120px] rounded-2xl bg-white border border-[#c7ddb5]" />
            </div>
            <Skeleton className="h-[300px] rounded-2xl bg-white border border-[#c7ddb5]" />
          </div>
        </div>
      </main>
    )
  }

  if (!employee) {
    return (
      <main className="flex-1 flex items-center justify-center bg-[#f2f6ee]">
        <div className="text-xl font-outfit font-bold text-[#64748B]">Employee not found</div>
      </main>
    )
  }


  const salaryStr = employee.salary || '0'
  const numericSalary = typeof salaryStr === 'number' ? salaryStr : parseFloat(salaryStr.replace(/[^0-9.]/g, ''))
  const basic = numericSalary * 0.6
  const hra = numericSalary * 0.24
  const allowances = numericSalary * 0.16

  const formatValue = (val: number) => {
    return `₹${Math.floor(val).toLocaleString('en-IN')}`
  }

  return (
    <main className="flex-1 flex flex-col p-4 gap-4 overflow-hidden bg-[#f2f6ee] font-outfit">
      {/* Breadcrumbs & Header Actions */}
      <header className="shrink-0 mb-6 flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1 ml-[44px]">
            <Link to="/employee" search={{ department: 'All', status: 'All' }} className="hover:text-[#102015] transition-colors">EMPLOYEES</Link>
            <span className="text-[#c7ddb5]">/</span>
            <span className="text-[#102015]">{employee.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/employee"
              search={{ department: 'All', status: 'All' }}
              className="w-8 h-8 rounded-full border border-[#c7ddb5] bg-white flex items-center justify-center text-[#64748B] hover:text-[#102015] hover:bg-[#ddead1] transition-all cursor-pointer shadow-sm"
              title="Back to Employees"
            >
              <ChevronLeft size={18} strokeWidth={2.5} />
            </Link>
            <h1 className="text-3xl font-bold text-[#102015] leading-tight tracking-tight">
              {employee.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button className="bg-[#658354] hover:bg-[#4b6043] text-white border-0 rounded-xl px-6 h-10 font-bold text-[13px] shadow-sm transition-all flex items-center gap-2 cursor-pointer" asChild>
            <Link to="/employee/edit/$employeeId" params={{ employeeId }}>
              <Edit2 size={14} strokeWidth={2.5} /> Edit profile
            </Link>
          </Button>
        </div>
      </header>

      {/* Content Grid */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Left Column - Profile Card & Info */}
        <div className="w-full lg:w-[280px] flex flex-col gap-4 shrink-0 overflow-y-auto scrollbar-hide pb-4">
          {/* Main Profile Card */}
          <div className="bg-white border border-[#c7ddb5] rounded-[20px] p-6 flex flex-col items-center shadow-sm relative overflow-hidden">
            {/* Top accent banner */}
            <div className="absolute top-0 left-0 right-0 h-16 bg-[#ddead1]"></div>

            <Avatar className="w-24 h-24 border-4 border-white mb-4 relative z-10 shadow-sm">
              <AvatarFallback className="text-3xl font-extrabold text-[#658354] bg-[#ddead1]">
                {employee.avatar}
              </AvatarFallback>
            </Avatar>

            <h2 className="text-xl font-bold text-[#102015] mb-1">{employee.name}</h2>
            <p className="text-[13px] font-semibold text-[#64748B] mb-3">{employee.role}</p>

            <Badge
              variant="outline"
              className={`px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider ${employee.status === 'Active' ? 'bg-[#ddead1] text-[#658354] border-[#c7ddb5]' : 'bg-[#FFF9E6] text-[#D9A441] border-[#FDE68A]'}`}
            >
              {employee.status}
            </Badge>

            <div className="w-full border-t border-[#c7ddb5] my-5" />

            <div className="w-full space-y-3.5">
              <div className="flex items-center gap-3 text-[13px]">
                <div className="w-7 h-7 rounded-lg bg-[#f2f6ee] border border-[#c7ddb5] flex items-center justify-center text-[#64748B] shrink-0">
                  <Briefcase size={14} strokeWidth={2.5} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Employee ID</span>
                  <span className="font-semibold text-[#102015]">{employee.employeeId || `${employee.id}`}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[13px]">
                <div className="w-7 h-7 rounded-lg bg-[#f2f6ee] border border-[#c7ddb5] flex items-center justify-center text-[#64748B] shrink-0">
                  <Mail size={14} strokeWidth={2.5} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Email</span>
                  <span className="font-semibold text-[#102015] truncate">{employee.email}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[13px]">
                <div className="w-7 h-7 rounded-lg bg-[#f2f6ee] border border-[#c7ddb5] flex items-center justify-center text-[#64748B] shrink-0">
                  <Phone size={14} strokeWidth={2.5} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Phone</span>
                  <span className="font-semibold text-[#102015]">{employee.phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[13px]">
                <div className="w-7 h-7 rounded-lg bg-[#f2f6ee] border border-[#c7ddb5] flex items-center justify-center text-[#64748B] shrink-0">
                  <CalendarDays size={14} strokeWidth={2.5} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Joined</span>
                  <span className="font-semibold text-[#102015]">{employee.joined}</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Right Column - Tabs & Details */}
        <div className="flex-1 flex flex-col min-h-0">


          {/* Tab Content - Overview */}
          <div className="flex-1 overflow-y-auto pr-2 scrollbar-hide space-y-4">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-[#c7ddb5] rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#64748B] mb-2 block">Current Salary</span>
                <div className="text-2xl font-bold text-[#102015] leading-none mb-1">
                  {typeof employee.salary === 'string' ? employee.salary.replace('000', 'K') : `₹${Math.floor(employee.salary / 1000)}K`}
                </div>
                <span className="text-[11px] font-semibold text-[#64748B]">Last raise · Apr 2025</span>
              </div>
              <div className="bg-[#ddead1] border border-[#c7ddb5] rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#658354] mb-2 block">Attendance · {currentMonthName}</span>
                <div className="text-2xl font-bold text-[#102015] leading-none mb-1">
                  {summaryData?.monthlyPercentage ?? 0}%
                </div>
                <span className="text-[11px] font-semibold text-[#658354]">
                  {summaryData?.monthlyPresent ?? 0} of {summaryData?.monthlyWorking ?? 0} days
                </span>
              </div>
              <div className="bg-white border border-[#c7ddb5] rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#64748B] mb-2 block">Leaves Taken</span>
                <div className="text-2xl font-bold text-[#102015] leading-none mb-1">
                  {summaryData?.leavesTaken ?? 0} <span className="text-lg text-[#64748B]">/ {summaryData?.totalAllowed ?? 18}</span>
                </div>
                <span className="text-[11px] font-semibold text-[#64748B]">
                  {summaryData?.remaining ?? 18} remaining
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {/* Compensation Table Card */}
              <div className="bg-white border border-[#c7ddb5] rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-[#102015] mb-4">Compensation Breakdown</h3>
                <div className="space-y-0 border border-[#c7ddb5] rounded-xl overflow-hidden">
                  <div className="grid grid-cols-3 items-center py-3 px-4 border-b border-[#c7ddb5] bg-slate-50/50">
                    <span className="font-bold text-[#64748B] text-[12px] uppercase tracking-wider">Component</span>
                    <span className="font-bold text-[#64748B] text-[12px] uppercase tracking-wider text-right">Amount</span>
                    <span className="font-bold text-[#64748B] text-[12px] uppercase tracking-wider text-right">% of Gross</span>
                  </div>
                  <div className="grid grid-cols-3 items-center py-3 px-4 border-b border-[#c7ddb5] hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-[#102015] text-[13px]">Basic</span>
                    <span className="font-semibold text-[#102015] text-[13px] text-right">
                      {employee.compensation?.basic || formatValue(basic)}
                    </span>
                    <span className="font-bold text-[#64748B] text-[12px] text-right">60%</span>
                  </div>
                  <div className="grid grid-cols-3 items-center py-3 px-4 border-b border-[#c7ddb5] hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-[#102015] text-[13px]">HRA</span>
                    <span className="font-semibold text-[#102015] text-[13px] text-right">
                      {employee.compensation?.hra || formatValue(hra)}
                    </span>
                    <span className="font-bold text-[#64748B] text-[12px] text-right">24%</span>
                  </div>
                  <div className="grid grid-cols-3 items-center py-3 px-4 border-b border-[#c7ddb5] hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-[#102015] text-[13px]">Allowances</span>
                    <span className="font-semibold text-[#102015] text-[13px] text-right">
                      {employee.compensation?.allowances || formatValue(allowances)}
                    </span>
                    <span className="font-bold text-[#64748B] text-[12px] text-right">16%</span>
                  </div>
                  <div className="grid grid-cols-3 items-center py-4 px-4 bg-[#ddead1]">
                    <span className="font-extrabold text-[#102015] text-[14px] uppercase tracking-wider">Total Gross</span>
                    <span className="font-extrabold text-[#658354] text-[15px] text-right">
                      {typeof employee.salary === 'number' ? `₹${employee.salary.toLocaleString('en-IN')}` : employee.salary}
                    </span>
                    <span className=""></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
