import { Hono } from 'hono'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcrypt'
import { zValidator } from '@hono/zod-validator'
import { signupSchema } from '../schemas/auth.js'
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
admin.patch('/:id/role', zValidator('json', z.object({ role: z.enum(['admin', 'user']) }), onValidationError), async (c) => {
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

export default admin
