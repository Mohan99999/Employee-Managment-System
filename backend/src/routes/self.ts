import { Hono } from 'hono';
import { db } from '../db/index.js';
import { eq, and, like, desc, inArray } from 'drizzle-orm';
import { users, employees, attendance, monthlyAttendance, payroll, generatedDocuments } from '../db/schema.js';
import { authMiddleware } from '../middleware/auth.js';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { updateProfileSchema } from '../schemas/self.js';
import { formatZodErrors } from '../utils/validation.js';

const self = new Hono();

// All routes require auth
self.use('/*', authMiddleware);

// Helper to calculate profile completion
const calculateProfileCompletion = (emp: any) => {
  const fields = ['phone', 'address', 'dob', 'gender', 'photo'];
  let filled = 0;
  fields.forEach(f => {
    if (emp[f] !== null && emp[f] !== undefined && emp[f] !== '') {
      filled++;
    }
  });
  return Math.round((filled / fields.length) * 100);
};

// 1. GET /self/profilec:\Users\sirig\AppData\Local\Packages\MicrosoftWindows.Client.Core_cw5n1h2txyewy\TempState\ScreenClip\{6E017323-4078-4D51-B1D0-02D348EBB3E5}.png
self.get('/profile', async (c) => {
  try {
    const sessionUser = (c as any).get('user');

    if (!sessionUser.employeeId) {
      return c.json({ success: false, message: 'User is not linked to an employee profile' }, 404);
    }

    const [userRec] = await db.select().from(users).where(eq(users.id, sessionUser.userId)).limit(1);
    const [empRec] = await db.select().from(employees).where(eq(employees.id, sessionUser.employeeId)).limit(1);

    if (!userRec || !empRec) {
      return c.json({ success: false, message: 'Profile data not found' }, 404);
    }

    return c.json({
      success: true,
      message: 'Profile fetched successfully',
      data: {
        user: {
          id: userRec.id,
          email: userRec.email,
          status: userRec.status
        },
        employee: {
          id: empRec.id,
          name: empRec.name,
          department: empRec.department || null,
          designation: empRec.role || null, // Mapping DB 'role' to 'designation' for frontend
          joiningDate: empRec.joiningDate || null,
          status: empRec.status
        },
        personalDetails: {
          phone: empRec.phone || null,
          dob: empRec.dob || null,
          gender: empRec.gender || null,
          address: empRec.address || null,
          photo: empRec.photo || null
        },
        profileCompletion: calculateProfileCompletion(empRec)
      }
    });

  } catch (error) {
    console.error('Failed to fetch self profile:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 2. PUT /self/profile

self.put('/profile', zValidator('json', updateProfileSchema, (result, c) => {
  if (!result.success) {
    return c.json({
      success: false,
      message: 'Validation failed',
      errors: formatZodErrors(result.error.issues)
    }, 400);
  }
}), async (c) => {
  try {
    const sessionUser = (c as any).get('user');
    if (!sessionUser.employeeId) {
      return c.json({ success: false, message: 'User is not linked to an employee profile' }, 404);
    }

    const updates = c.req.valid('json');

    // Remove undefined fields
    const sanitizedUpdates: any = {};
    const allowedFields = ['phone', 'address', 'dob', 'gender', 'photo'];
    let hasUpdates = false;

    allowedFields.forEach(field => {
      if (updates[field as keyof typeof updates] !== undefined) {
        sanitizedUpdates[field] = updates[field as keyof typeof updates];
        hasUpdates = true;
      }
    });

    if (!hasUpdates) {
      return c.json({ success: false, message: 'No valid fields provided for update' }, 400);
    }

    await db.update(employees)
      .set(sanitizedUpdates)
      .where(eq(employees.id, sessionUser.employeeId));

    // Refetch to calculate completion
    const [empRec] = await db.select().from(employees).where(eq(employees.id, sessionUser.employeeId)).limit(1);

    return c.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        employeeId: sessionUser.employeeId,
        updatedFields: Object.keys(sanitizedUpdates),
        profileCompletion: calculateProfileCompletion(empRec)
      }
    });
  } catch (error: any) {
    console.error('Failed to update self profile:', error);
    return c.json({
      success: false,
      errors: (error.message || '').split('\n').filter((line: string) => line.trim() !== ''),
      stack: (error.stack || '').split('\n')
    }, 500);
  }
});

// 3. GET /self/attendance  
self.get('/attendance', async (c) => {
  try {
    const sessionUser = (c as any).get('user');
    if (!sessionUser.employeeId) {
      return c.json({ success: false, message: 'User is not linked to an employee profile' }, 404);
    }

    const month = c.req.query('month');
    const year = c.req.query('year');

    if (!month || !year) {
      return c.json({ success: false, message: 'month and year query parameters are required' }, 400);
    }

    // Pad month if necessary
    const formattedMonth = month.padStart(2, '0');
    const monthYearStr = `${year}-${formattedMonth}`; // e.g., "2026-05"

    // Fetch daily records from attendance table directly based on date prefix
    const records = await db.select().from(attendance)
      .where(
        and(
          eq(attendance.employeeId, sessionUser.employeeId),
          like(attendance.date, `${monthYearStr}-%`)
        )
      );

    // Calculate summary dynamically
    const summary = {
      present: 0,
      absent: 0,
      leave: 0,
      halfDay: 0
    };

    const formattedRecords = records.map(r => {
      if (r.status === 'P') summary.present++;
      else if (r.status === 'A') summary.absent++;
      else if (r.status === 'L') summary.leave++;
      else if (r.status === 'H') summary.halfDay++;

      return {
        date: r.date,
        status: r.status,
        checkIn: r.checkIn,
        checkOut: r.checkOut
      };
    });

    return c.json({
      success: true,
      message: 'Attendance fetched successfully',
      data: {
        filters: { month: formattedMonth, year },
        summary,
        records: formattedRecords
      }
    });

  } catch (error) {
    console.error('Failed to fetch self attendance:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 4. GET /self/payroll
self.get('/payroll', async (c) => {
  try {
    const sessionUser = (c as any).get('user');
    if (!sessionUser.employeeId) {
      return c.json({ success: false, message: 'User is not linked to an employee profile' }, 404);
    }

    const records = await db.select().from(payroll)
      .where(eq(payroll.employeeId, sessionUser.employeeId))
      .orderBy(desc(payroll.monthYear));

    const formattedRecords = records.map(r => ({
      id: r.id,
      monthYear: r.monthYear,
      baseSalary: r.baseSalary,
      grossSalary: r.grossSalary,
      netSalary: r.netSalary,
      deductions: {
        pf: r.pf,
        tds: r.tds
      },
      status: r.status,
      processedAt: r.processedAt,
      currency: "INR",
      payslipPdfUrl: null // Placeholder for future PDF generation/storage integration
    }));

    return c.json({
      success: true,
      message: 'Payroll fetched successfully',
      data: {
        records: formattedRecords
      }
    });
  } catch (error) {
    console.error('Failed to fetch self payroll:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 5. GET /self/documents
self.get('/documents', async (c) => {
  try {
    const sessionUser = (c as any).get('user');
    if (!sessionUser.employeeId) {
      return c.json({ success: false, message: 'User is not linked to an employee profile' }, 404);
    }

    // Fetch documents, only finalized or signed
    const records = await db.select().from(generatedDocuments)
      .where(
        and(
          eq(generatedDocuments.employeeId, sessionUser.employeeId),
          inArray(generatedDocuments.status, ['finalized', 'signed'])
        )
      )
      .orderBy(desc(generatedDocuments.createdAt));

    const formattedRecords = records.map(r => ({
      id: r.id,
      title: r.title,
      // Default to general if category isn't on generatedDocs, but you can refine this by joining templates later
      category: "general",
      status: r.status,
      fileType: "pdf", // Assuming PDF for now based on pdfUrl
      pdfUrl: r.pdfUrl,
      createdAt: r.createdAt
    }));

    return c.json({
      success: true,
      message: 'Documents fetched successfully',
      data: {
        records: formattedRecords
      }
    });

  } catch (error) {
    console.error('Failed to fetch self documents:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

export default self;
