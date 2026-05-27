import { Hono } from 'hono'
import { db } from '../db/index.js'
import { payroll, employees, monthlyAttendance } from '../db/schema.js'
import { eq, and, or, sql, inArray, gte, lte } from 'drizzle-orm'

import { authMiddleware } from '../middleware/auth.js'

const app = new Hono()

// Apply auth middleware to all payroll routes
app.use('*', authMiddleware)

// Get payroll for a specific month
app.get('/', async (c) => {
  const month = c.req.query('month')
  const year = c.req.query('year')

  if (!month || !year) {
    return c.json({ error: 'Month and year are required' }, 400)
  }

  const monthYear = `${year}-${month.padStart(2, '0')}`

  try {
    const results = await db.select({
      id: payroll.id,
      employeeId: payroll.employeeId,
      name: employees.name,
      role: employees.role,
      department: employees.department,
      monthYear: payroll.monthYear,
      totalWorkingDays: payroll.totalWorkingDays,
      daysWorked: payroll.daysWorked,
      baseSalary: payroll.baseSalary,
      grossSalary: payroll.grossSalary,
      pf: payroll.pf,
      tds: payroll.tds,
      netSalary: payroll.netSalary,
      status: payroll.status,
      processedAt: payroll.processedAt
    })
      .from(payroll)
      .innerJoin(employees, eq(payroll.employeeId, employees.id))
      .where(eq(payroll.monthYear, monthYear))

    return c.json(results)
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Generate/Process payroll for a month
app.post('/generate', async (c) => {
  const body = await c.req.json()
  const { month, year } = body

  if (!month || !year) {
    return c.json({ error: 'Month and year are required' }, 400)
  }

  const m = parseInt(month)
  const y = parseInt(year)
  const monthYear = `${year}-${month.padStart(2, '0')}`

  try {
    // 1. Get employees to process: Active employees
    const employeesToProcess = await db.select().from(employees).where(
      eq(employees.status, 'active')
    )

    // 2. Get attendance for the month
    const attendanceRecords = await db.select().from(monthlyAttendance).where(eq(monthlyAttendance.monthYear, monthYear))
    const attMap = new Map(attendanceRecords.map(r => [r.employeeId, r.data]))

    // 3. Calculate total working days in month (excluding weekends)
    const daysInMonth = new Date(y, m, 0).getDate()
    let totalWorkingDays = 0
    for (let d = 1; d <= daysInMonth; d++) {
      const dayOfWeek = new Date(y, m - 1, d).getDay()
      if (dayOfWeek !== 0 && dayOfWeek !== 6) totalWorkingDays++
    }

    // 5. Calculate and prepare payroll records using the simplified logic
    const payrollData = employeesToProcess.map(emp => {
      const data = (attMap.get(emp.id) || {}) as Record<string, any>
      let payableDays = 0

      // Calculate payable days based on status credits:
      // P (Present) = 1.0
      // L (Paid Leave) = 1.0 (Enforced by UI limit)
      // H (Half Day) = 0.5
      // A (Absent) = 0.0
      Object.values(data).forEach(d => {
        if (d.status === 'P' || d.status === 'L') {
          payableDays += 1
        } else if (d.status === 'H') {
          payableDays += 0.5
        }
      })

      const baseSalary = emp.salary || 0
      const grossSalary = totalWorkingDays > 0 ? Math.round((baseSalary / totalWorkingDays) * payableDays) : 0

      const pf = Math.round(grossSalary * 0.12)
      const tds = Math.round(grossSalary * 0.10)
      const netSalary = grossSalary - pf - tds

      return {
        employeeId: emp.id,
        monthYear,
        totalWorkingDays,
        daysWorked: payableDays,
        baseSalary,
        grossSalary,
        pf,
        tds,
        netSalary,
        status: 'draft'
      }
    })

    // 6. Bulk Upsert into payroll table
    if (payrollData.length > 0) {
      await db.insert(payroll)
        .values(payrollData)
        .onConflictDoUpdate({
          target: [payroll.employeeId, payroll.monthYear],
          set: {
            totalWorkingDays: sql`EXCLUDED.total_working_days`,
            daysWorked: sql`EXCLUDED.days_worked`,
            baseSalary: sql`EXCLUDED.base_salary`,
            grossSalary: sql`EXCLUDED.gross_salary`,
            pf: sql`EXCLUDED.pf`,
            tds: sql`EXCLUDED.tds`,
            netSalary: sql`EXCLUDED.net_salary`,
            processedAt: sql`now()`
          }
        })
    }

    return c.json({ success: true, message: `Payroll generated for ${payrollData.length} employees.` })
  } catch (e: any) {
    console.error(e)
    return c.json({ error: e.message }, 500)
  }
})

// Update payroll status (Finalize/Pay)
app.patch('/status', async (c) => {
  const body = await c.req.json()
  const { ids, status } = body

  if (!ids || !Array.isArray(ids) || !status) {
    return c.json({ error: 'IDs array and status are required' }, 400)
  }

  try {
    await db.update(payroll)
      .set({ status })
      .where(inArray(payroll.id, ids))

    return c.json({ success: true, message: `Updated status to ${status} for ${ids.length} records.` })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

export default app
