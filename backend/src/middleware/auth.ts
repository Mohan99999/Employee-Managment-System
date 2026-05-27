import { verify } from 'hono/jwt'

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-ems-admin'

export const authMiddleware = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ success: false, message: 'Unauthorized: Missing or invalid token' }, 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = await verify(token, JWT_SECRET, 'HS256');
    c.set('user', payload);
    await next();
  } catch (error) {
    return c.json({ success: false, message: 'Unauthorized: Invalid token' }, 401);
  }
};

export const requireRole = (role: 'admin' | 'user') => {
  return async (c: any, next: any) => {
    const user = c.get('user');
    if (!user || user.role !== role) {
      return c.json({ success: false, message: 'Forbidden: Insufficient permissions' }, 403);
    }
    await next();
  };
};
