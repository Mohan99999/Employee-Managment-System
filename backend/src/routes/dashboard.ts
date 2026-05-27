import { Hono } from 'hono'
import { db } from '../db/index.js'
import { attendance, employees, generatedDocuments, payroll, monthlyAttendance } from '../db/schema.js'
import { eq, and, sql, desc } from 'drizzle-orm'

import { authMiddleware } from '../middleware/auth.js'

const app = new Hono()

// Apply auth middleware to all dashboard routes
app.use('*', authMiddleware)

app.get('/stats', async (c) => {
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  try {
    // 1. Total Active Employees
    const allActiveEmployees = await db.select({
      id: employees.id,
      name: employees.name,
      department: employees.department,
      salary: employees.salary,
      joiningDate: employees.joiningDate,
      createdAt: employees.createdAt
    })
    .from(employees)
    .where(eq(employees.status, 'active'))
    const total = allActiveEmployees.length

    // Calculate dynamic joined this month count based on joining date
    const currentMonthPrefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` // "YYYY-MM"
    const joinedThisMonth = allActiveEmployees.filter(emp =>
      emp.joiningDate && emp.joiningDate.startsWith(currentMonthPrefix)
    ).length

    // 2. Fetch today's check-ins from the optimized monthlyAttendance table
    const monthYear = today.substring(0, 7) // "YYYY-MM"
    const dayKey = today.split('-')[2] // "DD"

    const monthlyRecords = await db.select({
      employeeId: monthlyAttendance.employeeId,
      data: monthlyAttendance.data
    })
    .from(monthlyAttendance)
    .where(eq(monthlyAttendance.monthYear, monthYear))

    // Build a map of employee ID -> today's daily attendance data
    const todayStatusMap = new Map<number, { status: string, checkIn?: string, checkOut?: string }>()
    monthlyRecords.forEach(record => {
      const dataObj = record.data as Record<string, any>
      if (dataObj && dataObj[dayKey]) {
        todayStatusMap.set(record.employeeId, dataObj[dayKey])
      }
    })

    // 3. Count only explicit P, L, and A marks from the database
    let presentToday = 0
    let onLeave = 0
    let absentToday = 0
    let lateToday = 0
    const lateEntriesData: any[] = []

    allActiveEmployees.forEach(emp => {
      const todayData = todayStatusMap.get(emp.id)
      if (todayData) {
        if (todayData.status === 'P') {
          presentToday++
          if (todayData.checkIn && todayData.checkIn > '09:00') {
            lateToday++
            lateEntriesData.push({
              id: emp.id,
              name: emp.name,
              checkIn: todayData.checkIn,
              department: emp.department
            })
          }
        } else if (todayData.status === 'L') {
          onLeave++
        } else if (todayData.status === 'A') {
          absentToday++
        }
      }
    })

    // 4. Status Counts (Active, Resigned, etc.)
    const statusCountsResult = await db.select({
      status: employees.status,
      count: sql`count(*)`
    })
    .from(employees)
    .groupBy(employees.status)

    const statusCounts: Record<string, number> = {}
    statusCountsResult.forEach(r => {
      if (r.status) {
        statusCounts[r.status] = Number(r.count)
      }
    })

    // 7. Payroll Due Calculations
    const currentMonthPayroll = await db.select({
      grossSalary: payroll.grossSalary
    })
    .from(payroll)
    .where(eq(payroll.monthYear, monthYear))

    const grossPayrollDue = currentMonthPayroll.reduce((sum, p) => sum + (Number(p.grossSalary) || 0), 0)
    const payrollEmpCount = currentMonthPayroll.length

    const runByDate = new Date(d.getFullYear(), d.getMonth(), 30)
    const timeDiff = runByDate.getTime() - d.getTime()
    const daysLeft = Math.max(0, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)))

    const runByFormatted = runByDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const monthName = d.toLocaleDateString('en-US', { month: 'long' })

    // 8. Recent Activities Compilation
    const recentDocs = await db.select({
      id: generatedDocuments.id,
      title: generatedDocuments.title,
      createdAt: generatedDocuments.createdAt,
      status: generatedDocuments.status
    })
      .from(generatedDocuments)
      .orderBy(desc(generatedDocuments.createdAt))
      .limit(4)

    const recentEmployees = await db.select({
      id: employees.id,
      name: employees.name,
      createdAt: employees.createdAt
    })
      .from(employees)
      .orderBy(desc(employees.createdAt))
      .limit(4)

    const recentPayroll = await db.select({
      id: payroll.id,
      monthYear: payroll.monthYear,
      processedAt: payroll.processedAt
    })
      .from(payroll)
      .orderBy(desc(payroll.processedAt))
      .limit(4)

    const formatRelativeTime = (date: Date) => {
      const diffMs = d.getTime() - date.getTime()
      const diffSec = Math.floor(diffMs / 1000)
      const diffMin = Math.floor(diffSec / 60)
      const diffHrs = Math.floor(diffMin / 60)
      const diffDays = Math.floor(diffHrs / 24)

      if (diffDays > 1) {
        return `${diffDays} days ago`
      } else if (diffDays === 1) {
        return 'Yesterday'
      } else if (diffHrs >= 1) {
        return `${diffHrs}h ago`
      } else if (diffMin >= 1) {
        return `${diffMin}m ago`
      } else {
        return 'Just now'
      }
    }

    const compiledActivities: any[] = []

    recentDocs.forEach(doc => {
      if (doc.createdAt) {
        const date = new Date(doc.createdAt)
        compiledActivities.push({
          id: `doc-${doc.id}`,
          timestamp: date.getTime(),
          time: formatRelativeTime(date),
          text: doc.status === 'draft' ? 'Document draft created' : 'Document generated',
          detail: doc.title
        })
      }
    })

    recentEmployees.forEach(emp => {
      if (emp.createdAt) {
        const date = new Date(emp.createdAt)
        compiledActivities.push({
          id: `emp-${emp.id}`,
          timestamp: date.getTime(),
          time: formatRelativeTime(date),
          text: 'New employee joined',
          detail: emp.name
        })
      }
    })

    recentPayroll.forEach(p => {
      if (p.processedAt) {
        const date = new Date(p.processedAt)
        compiledActivities.push({
          id: `pay-${p.id}`,
          timestamp: date.getTime(),
          time: formatRelativeTime(date),
          text: 'Payroll finalized',
          detail: `${p.monthYear} slips`
        })
      }
    })

    compiledActivities.sort((a, b) => b.timestamp - a.timestamp)
    const activitiesFeed = compiledActivities.slice(0, 4)

    const departmentsCount = new Set(allActiveEmployees.map(emp => emp.department).filter(Boolean)).size || 5
    const docsCountRes = await db.select({ count: sql`count(*)` }).from(generatedDocuments)
    const documentsCount = Number(docsCountRes[0]?.count || 0) || 8

    return c.json({
      total,
      joinedThisMonth,
      presentToday,
      onLeave,
      absentToday,
      lateToday,
      departmentsCount,
      documentsCount,
      statusCounts,
      lateEntries: lateEntriesData,
      payrollDue: {
        gross: grossPayrollDue,
        runBy: runByFormatted,
        daysLeft,
        slipsCount: payrollEmpCount,
        monthName
      },
      activities: activitiesFeed
    })

  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

export default app
