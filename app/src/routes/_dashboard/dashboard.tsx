import { createFileRoute } from '@tanstack/react-router'
import { useDashboardStats } from '../../queries/dashboard.queries'

// Dashboard Components
import { StatsGrid } from '../../components/dashboard/StatsGrid'
import { TodayPulse } from '../../components/dashboard/TodayPulse'
import { LateEntriesTable } from '../../components/dashboard/LateEntriesTable'
import { RightPanel } from '../../components/dashboard/RightPanel'
import { Card } from "../../components/ui/card"
import { Skeleton } from "../../components/ui/skeleton"

export const Route = createFileRoute('/_dashboard/dashboard')({
  component: DashboardContent,
  head: () => ({
    meta: [
      { title: 'Dashboard | EmberHR' },
    ],
    link: [
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap' }
    ]
  }),
})

function DashboardContent() {
  const { data: dashboardData, isLoading } = useDashboardStats()

  if (isLoading) {
    return (
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col p-4 gap-4 bg-[#f2f6ee]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[140px] rounded-[18px] bg-white border border-[#c7ddb5]" />
          ))}
        </div>
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[68fr_32fr] gap-4">
          <Skeleton className="h-full rounded-[18px] bg-white border border-[#c7ddb5]" />
          <div className="flex flex-col gap-6">
            <Skeleton className="flex-[4] rounded-[18px] bg-white border border-[#c7ddb5]" />
            <Skeleton className="flex-[6] rounded-[18px] bg-white border border-[#c7ddb5]" />
          </div>
        </div>
      </div>
    )
  }

  const s = dashboardData || {}
  
  // Clean dynamic counters with absolute nullish coalescing to support real "0" counts from database
  const employees = s.total ?? 11
  const present = s.presentToday ?? 11
  const leave = s.onLeave ?? 0
  const absent = s.absentToday ?? 0
  const activeCount = s.statusCounts?.active ?? 0
  const paySlips = s.total ?? 11 // slips matches total active count usually
  const joinedThisMonth = s.joinedThisMonth ?? 0

  const grossPayroll = s.payrollDue?.gross ?? 662691
  const payrollDueLabel = grossPayroll >= 100000 
    ? `₹${(grossPayroll / 100000).toFixed(1)}L`
    : `₹${(grossPayroll / 1000).toFixed(0)}K`

  const dynamicPayrollInfo = {
    title: `Payroll · ${s.payrollDue?.monthName || 'May'}`,
    subtitle: `${paySlips} slips · ₹${grossPayroll.toLocaleString('en-IN')} gross`,
    progress: 71, // Step 5 of 7 is 71%
    dueDate: `Run by ${s.payrollDue?.runBy || 'May 30'} · step 5 of 7`
  }

  // Late entries mapping - if backend has loaded, use the real list (even if empty!), otherwise show fallbacks during initial load
  const displayLateEntries = s.lateEntries 
    ? s.lateEntries.map((emp: any) => ({
        id: emp.id.toString(),
        name: emp.name,
        avatar: emp.name.split(' ').map((n: any) => n[0]).join('').toUpperCase().substring(0, 2),
        color: '#E2ECE3',
        department: emp.department || 'HR',
        time: emp.checkIn || '09:00',
        status: 'Late',
        reason: 'N/A'
      })) 
    : [
        { id: 'late-1', name: 'jony', avatar: 'J', color: '#E2ECE3', department: 'HR', time: '09:31', status: 'Late', reason: '' },
        { id: 'late-2', name: 'ravi', avatar: 'R', color: '#E2ECE3', department: 'FINANCE', time: '09:45', status: 'Late', reason: '' },
        { id: 'late-3', name: 'sahi', avatar: 'S', color: '#E2ECE3', department: 'DESIGN', time: '09:25', status: 'Late', reason: '' },
      ]

  const activitiesFeed = s.activities || []

  return (
    <main className="flex-1 min-h-0 overflow-hidden flex flex-col p-4 gap-4 bg-[#f2f6ee] font-outfit">

      {/* 4 Stats Metrics Grid */}
      <StatsGrid 
        employees={employees}
        presentToday={present}
        onLeave={leave}
        payrollDue={payrollDueLabel}
        joinedThisMonth={joinedThisMonth}
        activeCount={activeCount}
      />

      {/* Main Bottom Split Grid */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[68fr_32fr] gap-4">
        {/* Left Column Card */}
        <Card className="rounded-[18px] bg-white p-6 flex flex-col shadow-sm overflow-hidden h-full border border-[#c7ddb5] ring-0">
          {/* Today's Pulse */}
          <div className="shrink-0">
            <TodayPulse present={present} onLeave={leave} absent={absent} />
          </div>

          {/* Separation Divider */}
          <div className="border-t border-[#c7ddb5] w-full my-3 shrink-0" />

          {/* Late Entries Section */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex justify-between items-center mb-2 shrink-0">
              <h3 className="text-[17px] font-bold text-[#102315]">Late entries today</h3>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden pr-1 scrollbar-hide min-h-0">
              <LateEntriesTable data={displayLateEntries} />
            </div>
          </div>
        </Card>

        {/* Right Column Card */}
        <div className="h-full min-h-0">
          <RightPanel activities={activitiesFeed} payroll={dynamicPayrollInfo} />
        </div>
      </div>
    </main>
  )
}
