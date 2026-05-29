import { Hono } from 'hono'
import { db } from '../db/index.js'
import { employees, attendance, monthlyAttendance, payroll, generatedDocuments } from '../db/schema.js'
import { eq, and, or, ilike, sql, desc } from 'drizzle-orm'
import { zValidator } from '@hono/zod-validator'
import { createEmployeeSchema } from '../schemas/employee.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'

const onValidationError = (result: any, c: any) => {
  if (!result.success) {
    const errorMap = result.error.issues.reduce((acc: any, issue: any) => {
      const path = issue.path.join('.');
      acc[path] = issue.message;
      return acc;
    }, {} as Record<string, string>);
    return c.json({
      success: false,
      message: result.error.issues[0].message,
      errors: errorMap
    }, 400);
  }
}

const employee = new Hono()

// Apply auth middleware to all routes in this router
employee.use('*', authMiddleware)

employee.post('/', requireRole('admin'), zValidator('json', createEmployeeSchema, onValidationError), async (c) => {
  try {
    const data = c.req.valid('json');

    // Check if email already exists
    const [existingEmployee] = await db.select().from(employees).where(eq(employees.email, data.email)).limit(1);
    if (existingEmployee) {
      return c.json({ success: false, message: 'Employee with this email already exists' }, 400);
    }

    const [newEmployee] = await db.insert(employees).values(data).returning();
    return c.json({ success: true, message: 'Employee added successfully', employee: newEmployee });
  } catch (error: any) {
    console.error('Failed to add employee:', error);
    if (error.code === '23505') {
      return c.json({ success: false, message: 'Employee with this email already exists' }, 400);
    }
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

employee.get('/', requireRole('admin'), async (c) => {
  try {
    const department = c.req.query('department')
    const status = c.req.query('status')
    const search = c.req.query('search')
    const page = parseInt(c.req.query('page') || '1')
    const limit = parseInt(c.req.query('limit') || '8')
    const offset = (page - 1) * limit

    const conditions = []
    const countConditions = []

    if (department) {
      conditions.push(eq(employees.department, department))
      countConditions.push(eq(employees.department, department))
    }
    if (status) conditions.push(eq(employees.status, status))

    if (search) {
      const searchCondition = or(
        ilike(employees.name, `%${search}%`),
        ilike(employees.email, `%${search}%`),
        ilike(employees.role, `%${search}%`)
      )
      conditions.push(searchCondition)
      countConditions.push(searchCondition)
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined
    const countWhereClause = countConditions.length > 0 ? and(...countConditions) : undefined

    const filteredEmployees = await db.select()
      .from(employees)
      .where(whereClause)
      .orderBy(desc(employees.id))
      .limit(limit)
      .offset(offset)

    const countResult = await db.select({ count: sql`count(*)` })
      .from(employees)
      .where(whereClause)

    const total = Number(countResult[0].count)

    const statusCountsResult = await db.select({
      status: employees.status,
      count: sql`count(*)`
    })
      .from(employees)
      .where(countWhereClause)
      .groupBy(employees.status);

    const statusCounts = statusCountsResult.reduce((acc: any, curr: any) => {
      acc[curr.status || 'unknown'] = Number(curr.count);
      return acc;
    }, {});

    return c.json({
      success: true,
      employees: filteredEmployees,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      statusCounts
    })
  } catch (error) {
    console.error('Failed to fetch employees:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

employee.get('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid employee ID' }, 400);
    }

    const user = (c as any).get('user');
    // Security check: Only admins can view any profile. Regular users can only view their own.
    if (user.role !== 'admin' && user.employeeId?.toString() !== id.toString()) {
      return c.json({ success: false, message: 'Forbidden: You can only view your own profile' }, 403);
    }

    const [employee] = await db.select().from(employees).where(eq(employees.id, id)).limit(1);
    if (!employee) {
      return c.json({ success: false, message: 'Employee not found' }, 404);
    }
    return c.json({ success: true, employee });
  } catch (error) {
    console.error('Failed to fetch employee:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

employee.put('/:id', requireRole('admin'), zValidator('json', createEmployeeSchema.partial(), onValidationError), async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid employee ID' }, 400);
    }
    const data = c.req.valid('json');

    const [updatedEmployee] = await db.update(employees)
      .set(data)
      .where(eq(employees.id, id))
      .returning();

    if (!updatedEmployee) {
      return c.json({ success: false, message: 'Employee not found' }, 404);
    }

    return c.json({ success: true, message: 'Employee updated successfully', employee: updatedEmployee });
  } catch (error) {
    console.error('Failed to update employee:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

employee.delete('/:id', requireRole('admin'), async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    if (isNaN(id)) {
      return c.json({ success: false, message: 'Invalid employee ID' }, 400);
    }

    const [deletedEmployee] = await db.delete(employees).where(eq(employees.id, id)).returning();

    if (!deletedEmployee) {
      return c.json({ success: false, message: 'Employee not found' }, 404);
    }

    return c.json({ success: true, message: 'Employee deleted successfully', employee: deletedEmployee });
  } catch (error) {
    console.error('Failed to delete employee:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

export default employee
