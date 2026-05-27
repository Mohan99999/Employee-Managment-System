import { Hono } from 'hono'
import { db } from '../db/index.js'
import { monthlyAttendance, employees } from '../db/schema.js'
import { eq, and, or, ilike, sql, inArray } from 'drizzle-orm'

import { authMiddleware } from '../middleware/auth.js'

const app = new Hono()

// Apply auth middleware to all attendance routes
app.use('*', authMiddleware)

// Helper to get day string from date string (YYYY-MM-DD -> DD)
const getDayFromDate = (date: string) => date.split('-')[2];
const getMonthYearFromDate = (date: string) => date.substring(0, 7);

// Get attendance and consolidated summary stats for a month
app.get('/', async (c) => {
  const month = c.req.query('month')
  const year = c.req.query('year')
  const department = c.req.query('department')
  const search = c.req.query('search')

  if (!month || !year) {
    return c.json({ error: 'Month and year are required' }, 400)
  }

  const monthYear = `${year}-${month.padStart(2, '0')}`

  let prevMonth = parseInt(month) - 1
  let prevYear = parseInt(year)
  if (prevMonth < 1) {
    prevMonth = 12
    prevYear -= 1
  }
  const prevMonthYear = `${prevYear}-${prevMonth.toString().padStart(2, '0')}`

  try {
    // Get filtered employee IDs
    const empConditions = [eq(employees.status, 'active')]
    if (department && department !== 'All') {
      empConditions.push(eq(employees.department, department))
    }
    if (search) {
      const searchCondition = or(
        ilike(employees.name, `%${search}%`),
        ilike(employees.email, `%${search}%`),
        ilike(employees.role, `%${search}%`)
      );
      if (searchCondition) empConditions.push(searchCondition);
    }

    let empIds: number[] = []
    if (empConditions.length > 0) {
      const whereClause = empConditions.length > 1 ? and(...empConditions) : empConditions[0]
      const filteredEmps = await db.select({ id: employees.id })
        .from(employees)
        .where(whereClause!)
      empIds = filteredEmps.map(e => e.id)
    }

    if (empIds.length === 0) {
      return c.json({
        records: [],
        summary: {
          currentMonth: { avg: 0, totalLeaves: 0, leavePeople: 0, lateEntries: 0 },
          prevMonth: { avg: 0, lateEntries: 0 },
          year: { perfectMonths: 0 }
        }
      })
    }

    // 1. Fetch current month's attendance records
    const attendanceConditions = [
      eq(monthlyAttendance.monthYear, monthYear),
      inArray(monthlyAttendance.employeeId, empIds)
    ]
    const results = await db.select().from(monthlyAttendance).where(and(...attendanceConditions))

    // Helper to calculate statistics on a set of monthlyAttendance records in-memory
    const calculateMonthStats = (monthlyRecords: typeof results, m: number, y: number) => {
      const daysInMonth = new Date(y, m, 0).getDate()
      let workingDaysCount = 0
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(y, m - 1, d)
        if (date.getDay() !== 0 && date.getDay() !== 6) workingDaysCount++
      }

      const totalEmployees = empIds.length
      const totalWorkingOpportunities = totalEmployees * workingDaysCount
      let presentDays = 0
      let totalLeaves = 0
      const leavePeopleSet = new Set()
      let lateEntries = 0

      monthlyRecords.forEach(row => {
        Object.values(row.data as Record<string, any>).forEach(dayData => {
          if (dayData.status === 'P') {
            presentDays += 1
            if (dayData.checkIn && dayData.checkIn > '09:00') lateEntries++
          } else if (dayData.status === 'H') {
            presentDays += 0.5
            totalLeaves += 0.5
            leavePeopleSet.add(row.employeeId)
            if (dayData.checkIn && dayData.checkIn > '09:00') lateEntries++
          } else if (dayData.status === 'L') {
            totalLeaves += 1
            leavePeopleSet.add(row.employeeId)
          }
        })
      })

      const avg = totalWorkingOpportunities > 0 ? Math.round((presentDays / totalWorkingOpportunities) * 100) : 0
      return { avg, totalLeaves, leavePeople: leavePeopleSet.size, lateEntries }
    }

    // 2. Compute current month's stats in-memory directly from our loaded results (0 extra queries!)
    const currentStats = calculateMonthStats(results, parseInt(month), parseInt(year))

    // 3. Fetch previous month's attendance records to calculate stats comparison
    const prevMonthRecords = await db.select().from(monthlyAttendance).where(
      and(
        eq(monthlyAttendance.monthYear, prevMonthYear),
        inArray(monthlyAttendance.employeeId, empIds)
      )
    )
    const previousStats = calculateMonthStats(prevMonthRecords, prevMonth, prevYear)

    // 4. Perfect months count (for these specific filtered employees)
    const yearResults = await db.select().from(monthlyAttendance).where(
      and(
        sql`month_year LIKE ${`${year}-%`}`,
        inArray(monthlyAttendance.employeeId, empIds)
      )
    )

    const monthAbsences: Record<string, boolean> = {}
    yearResults.forEach(row => {
      const m = row.monthYear.split('-')[1]
      const hasAbsence = Object.values(row.data as Record<string, any>).some(d => d.status === 'A')
      if (hasAbsence) monthAbsences[m] = true
      else if (monthAbsences[m] === undefined) monthAbsences[m] = false
    })

    const perfectMonthsCount = Object.values(monthAbsences).filter(absent => !absent).length

    // Return consolidated object: records + summary statistics in a single response!
    return c.json({
      records: results,
      summary: {
        currentMonth: currentStats,
        prevMonth: { avg: previousStats.avg, lateEntries: previousStats.lateEntries },
        year: { perfectMonths: perfectMonthsCount }
      }
    })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get attendance summary for a specific employee and year
app.get('/summary/:employeeId/:year', async (c) => {
  const employeeId = parseInt(c.req.param('employeeId'))
  const year = c.req.param('year')
  const month = c.req.query('month') // optional

  if (isNaN(employeeId) || !year) {
    return c.json({ error: 'Valid employeeId and year are required' }, 400)
  }

  try {
    // 1. Fetch all monthly attendance records for the employee for the given year
    const results = await db.select()
      .from(monthlyAttendance)
      .where(
        and(
          eq(monthlyAttendance.employeeId, employeeId),
          sql`month_year LIKE ${`${year}-%`}`
        )
      )

    // Calculate leaves taken in the entire year
    let leavesTaken = 0
    results.forEach(row => {
      const data = row.data as Record<string, any>
      Object.values(data).forEach(dayData => {
        if (dayData.status === 'L') {
          leavesTaken += 1
        } else if (dayData.status === 'H') {
          leavesTaken += 0.5
        }
      })
    })

    const totalAllowed = 18
    const remaining = Math.max(0, totalAllowed - leavesTaken)

    // If month is provided, calculate month-specific stats
    let monthlyPercentage = 0
    let monthlyPresent = 0
    let monthlyWorking = 0

    if (month) {
      const mInt = parseInt(month)
      const yInt = parseInt(year)
      
      if (!isNaN(mInt) && !isNaN(yInt)) {
        // Calculate working days in the month
        const daysInMonth = new Date(yInt, mInt, 0).getDate()
        for (let d = 1; d <= daysInMonth; d++) {
          const date = new Date(yInt, mInt - 1, d)
          if (date.getDay() !== 0 && date.getDay() !== 6) monthlyWorking++
        }

        // Find the record for the specific month
        const targetMonthYear = `${year}-${month.padStart(2, '0')}`
        const monthRecord = results.find(r => r.monthYear === targetMonthYear)
        if (monthRecord) {
          const data = monthRecord.data as Record<string, any>
          Object.values(data).forEach(dayData => {
            if (dayData.status === 'P') {
              monthlyPresent += 1
            } else if (dayData.status === 'H') {
              monthlyPresent += 0.5
            }
          })
        }

        monthlyPercentage = monthlyWorking > 0 ? Math.round((monthlyPresent / monthlyWorking) * 100) : 0
      }
    }

    return c.json({
      leavesTaken,
      totalAllowed,
      remaining,
      monthlyPercentage,
      monthlyPresent,
      monthlyWorking
    })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get perfect months count for all active employees for a given year
app.get('/perfect-months-count', async (c) => {
  const year = c.req.query('year')
  if (!year) {
    return c.json({ error: 'Year is required' }, 400)
  }

  try {
    // Get all active employee IDs
    const activeEmps = await db.select({ id: employees.id })
      .from(employees)
      .where(eq(employees.status, 'active'))
    const empIds = activeEmps.map(e => e.id)

    if (empIds.length === 0) {
      return c.json({ count: 0 })
    }

    // Get all attendance for the year for active employees
    const results = await db.select()
      .from(monthlyAttendance)
      .where(
        and(
          sql`month_year LIKE ${`${year}-%`}`,
          inArray(monthlyAttendance.employeeId, empIds)
        )
      )

    const monthAbsences: Record<string, boolean> = {}
    results.forEach(row => {
      const m = row.monthYear.split('-')[1]
      const hasAbsence = Object.values(row.data as Record<string, any>).some(d => d.status === 'A')
      if (hasAbsence) {
        monthAbsences[m] = true
      } else if (monthAbsences[m] === undefined) {
        monthAbsences[m] = false
      }
    })

    const count = Object.values(monthAbsences).filter(absent => !absent).length

    return c.json({ count })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Save or update bulk attendance
app.post('/bulk', async (c) => {
  const body = await c.req.json()
  const { date, records } = body

  if (!date || !records || typeof records !== 'object') {
    return c.json({ error: 'Missing date or records object' }, 400)
  }

  const monthYear = getMonthYearFromDate(date)
  const day = getDayFromDate(date)

  try {
    const results = await db.transaction(async (tx) => {
      const promises = Object.entries(records).map(async ([empId, recordVal]: [string, any]) => {
        const employeeId = parseInt(empId)
        if (isNaN(employeeId)) return null

        const { status, checkIn, checkOut } = recordVal
        if (!status) return null

        const dailyData = { status, checkIn, checkOut }

        return tx.insert(monthlyAttendance)
          .values({
            employeeId,
            monthYear,
            data: { [day]: dailyData }
          })
          .onConflictDoUpdate({
            target: [monthlyAttendance.employeeId, monthlyAttendance.monthYear],
            set: {
              data: sql`monthly_attendance.data || ${JSON.stringify({ [day]: dailyData })}::jsonb`
            }
          })
          .returning()
      })
      return Promise.all(promises)
    })

    return c.json({ success: true, count: results.filter(Boolean).length })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Save or update attendance
app.post('/', async (c) => {
  const body = await c.req.json()
  const { employeeId, date, status, checkIn, checkOut } = body

  if (!employeeId || !date || !status) {
    return c.json({ error: 'Missing required fields' }, 400)
  }

  const monthYear = getMonthYearFromDate(date)
  const day = getDayFromDate(date)
  const dailyData = { status, checkIn, checkOut }

  try {
    // Upsert into monthlyAttendance using jsonb_set on conflict
    const result = await db.insert(monthlyAttendance)
      .values({
        employeeId,
        monthYear,
        data: { [day]: dailyData }
      })
      .onConflictDoUpdate({
        target: [monthlyAttendance.employeeId, monthlyAttendance.monthYear],
        set: {
          data: sql`monthly_attendance.data || ${JSON.stringify({ [day]: dailyData })}::jsonb`
        }
      })
      .returning()

    // Compatibility: Return the day object like before
    return c.json({
      employeeId,
      date,
      ...dailyData
    })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

export default app
