import { Hono } from 'hono'
import { db } from '../db/index.js'
import { users, employees } from '../db/schema.js'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { zValidator } from '@hono/zod-validator'
import { signupSchema } from '../schemas/auth.js'
import { sendAccountCreatedEmail } from '../utils/mailer.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'
import { z } from 'zod'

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

const admin = new Hono()

// Apply auth middleware and admin role check to all routes in this router
admin.use('*', authMiddleware)
admin.use('*', requireRole('admin'))

// GET /admin/users
admin.get('/', async (c) => {
  try {
    const allUsers = await db.select().from(users);
    const sanitizedUsers = allUsers.map(u => ({
      id: u.id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      isVerified: u.isVerified
    }));
    return c.json({ success: true, users: sanitizedUsers });
  } catch (error) {
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// POST /admin/users
admin.post('/', zValidator('json', signupSchema, onValidationError), async (c) => {
  try {
    const { name, email, password } = c.req.valid('json');

    const [existingUser] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingUser) {
      return c.json({ success: false, message: 'Email already in use' }, 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [newUser] = await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
      isVerified: true
    }).returning();

    return c.json({
      success: true,
      message: 'User created successfully',
      user: {
        id: newUser.id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// DELETE /admin/users/:id
admin.delete('/:id', async (c) => {
  try {
    const id = Number(c.req.param('id'));
    const user = (c as any).get('user');

    if (id === user.userId) {
      return c.json({ success: false, message: 'Admin should not delete themselves' }, 400);
    }

    const result = await db.delete(users).where(eq(users.id, id)).returning();
    if (result.length === 0) {
      return c.json({ success: false, message: 'User not found' }, 404);
    }

    return c.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// PATCH /admin/users/:id/role
admin.patch('/:id/role', zValidator('json', z.object({ role: z.enum(['admin', 'employee']) }), onValidationError), async (c) => {
  try {
    const id = Number(c.req.param('id'));
    const { role } = c.req.valid('json');
    const user = (c as any).get('user');

    if (id === user.userId) {
      return c.json({ success: false, message: 'Admin should not change their own role' }, 400);
    }

    const result = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
    if (result.length === 0) {
      return c.json({ success: false, message: 'User not found' }, 404);
    }

    return c.json({ success: true, message: 'User role updated successfully' });
  } catch (error) {
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// POST /admin/create-employee-account
admin.post('/create-employee-account', zValidator('json', z.object({ employeeId: z.number(), email: z.string().email() }), onValidationError), async (c) => {
  try {
    const { employeeId, email } = c.req.valid('json');
    const adminUser = (c as any).get('user');

    // Check employee exists
    const [employee] = await db.select().from(employees).where(eq(employees.id, employeeId)).limit(1);
    if (!employee) {
      return c.json({ success: false, message: 'Employee not found' }, 404);
    }

    // Check no user already linked to this employee
    const [existingLinkedUser] = await db.select().from(users).where(eq(users.employeeId, employeeId)).limit(1);
    if (existingLinkedUser) {
      return c.json({ success: false, message: 'User account already exists for this employee' }, 400);
    }

    // Check if email already taken
    const [existingEmailUser] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingEmailUser) {
      return c.json({ success: false, message: 'Email is already taken by another user' }, 400);
    }

    // Generate credentials
    const tempPassword = crypto.randomBytes(8).toString('hex');
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const tempPasswordExpiresAt = new Date();
    tempPasswordExpiresAt.setDate(tempPasswordExpiresAt.getDate() + 7); // 7 days from now

    // Insert user
    await db.insert(users).values({
      name: employee.name,
      email: email,
      password: hashedPassword,
      role: 'employee',
      status: 'pending_activation',
      isVerified: true,
      mustChangePassword: true,
      tempPasswordExpiresAt: tempPasswordExpiresAt,
      employeeId: employeeId,
      createdBy: adminUser.userId
    });

    // Send email
    await sendAccountCreatedEmail(email, tempPassword, employee.name);

    return c.json({ success: true, message: 'Employee account created successfully' });
  } catch (error) {
    console.error('Failed to create employee account:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// POST /admin/users/:userId/reset-temp-password
admin.post('/:userId/reset-temp-password', async (c) => {
  try {
    const userIdStr = c.req.param('userId');
    const userId = parseInt(userIdStr, 10);

    if (isNaN(userId)) {
      return c.json({ success: false, message: 'Invalid user ID' }, 400);
    }

    // 1. Fetch user & validate state
    const [targetUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!targetUser) {
      return c.json({ success: false, message: 'User not found' }, 404);
    }

    if (targetUser.role !== 'employee') {
      return c.json({ success: false, message: 'User is not eligible for a reset' }, 400);
    }

    // 2. Generate new credentials
    const tempPassword = crypto.randomBytes(8).toString('hex');
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const tempPasswordExpiresAt = new Date();
    tempPasswordExpiresAt.setDate(tempPasswordExpiresAt.getDate() + 7);

    // 3. Update users table with new hashed password
    await db
      .update(users)
      .set({
        password: hashedPassword,
        mustChangePassword: true,
        tempPasswordExpiresAt: tempPasswordExpiresAt,
        status: 'pending_activation'
      })
      .where(eq(users.id, userId));

    // 4. Send email
    await sendAccountCreatedEmail(targetUser.email, tempPassword, targetUser.name);

    return c.json({
      success: true,
      message: 'Temporary password reset and email sent successfully',
      userId: userId,
      employeeId: targetUser.employeeId,
      email: targetUser.email,
      expiresAt: tempPasswordExpiresAt.toISOString()
    });
  } catch (error) {
    console.error('Failed to reset temp password:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

export default admin
