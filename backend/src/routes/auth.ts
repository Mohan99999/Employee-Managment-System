import { Hono } from 'hono'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { eq } from 'drizzle-orm'
import { sign, verify } from 'hono/jwt'
import crypto from 'crypto'
import bcrypt from 'bcrypt'
import { zValidator } from '@hono/zod-validator'
import { sendOTP } from '../utils/mailer.js'
import { signupSchema, loginSchema, verifyEmailSchema, forgotPasswordSchema, resetPasswordSchema, updatePasswordSchema } from '../schemas/auth.js'
import { authMiddleware } from '../middleware/auth.js'
import { loginLimiter, signupLimiter, generalAuthLimiter } from '../middleware/rateLimiter.js'

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-ems-admin'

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

const auth = new Hono()

// 1. Signup API
auth.post('/signup', signupLimiter, zValidator('json', signupSchema, onValidationError), async (c) => {
  try {
    const { name, email, password } = c.req.valid('json');

    console.log('Signup attempt:', { email });

    const [existingUser] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (existingUser) {
      return c.json({
        success: false,
        message: 'Email already in use'
      }, 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomInt(100000, 999999).toString();

    const [newUser] = await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
      role: 'employee',
      isVerified: false,
      verificationToken
    }).returning();

    await sendOTP(newUser.email, verificationToken);

    return c.json({
      success: true,
      message: 'Account created! Please check your email for the verification code.',
      email: newUser.email
    });

  } catch (error) {
    console.error('Signup error:', error);
    return c.json({
      success: false,
      message: 'Internal server error'
    }, 500);
  }
});

// 2. Verify Email API
auth.post('/verify-email', generalAuthLimiter, zValidator('json', verifyEmailSchema, onValidationError), async (c) => {
  try {
    const { email, code } = c.req.valid('json');

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || user.verificationToken !== code) {
      return c.json({ success: false, message: 'Invalid or expired code' }, 400);
    }

    await db.update(users).set({
      isVerified: true,
      verificationToken: null
    }).where(eq(users.id, user.id));

    return c.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    console.error('Verification error:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 2.5 Resend Verification OTP
auth.post('/resend-verification-otp', generalAuthLimiter, async (c) => {
  try {
    const { email } = await c.req.json();
    if (!email) {
      return c.json({ success: false, message: 'Email is required' }, 400);
    }

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user) {
      return c.json({ success: false, message: 'User not found' }, 404);
    }

    if (user.isVerified) {
      return c.json({ success: false, message: 'Email is already verified' }, 400);
    }

    const newCode = crypto.randomInt(100000, 999999).toString();
    await db.update(users).set({ verificationToken: newCode }).where(eq(users.id, user.id));
    await sendOTP(user.email, newCode);

    return c.json({ success: true, message: 'A new OTP has been sent to your email.' });
  } catch (error) {
    console.error('Resend OTP error:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 3. Login API
auth.post('/login', loginLimiter, zValidator('json', loginSchema, onValidationError), async (c) => {
  try {
    const { email, password } = c.req.valid('json');

    console.log('Login attempt:', { email });

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user) {
      return c.json({
        success: false,
        message: 'Email not registered signup to continue'
      }, 401);
    }

    if (!user.isVerified) {
      return c.json({
        success: false,
        message: 'Email not verified. Please verify your email before logging in.'
      }, 403);
    }

    if (user.status === 'inactive') {
      return c.json({
        success: false,
        message: 'Account is inactive'
      }, 403);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return c.json({
        success: false,
        message: 'Invalid credentials'
      }, 401);
    }

    if (user.mustChangePassword) {
      const payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId,
        scope: 'first_login_password_change',
        exp: Math.floor(Date.now() / 1000) + 60 * 15,
      };
      const accessToken = await sign(payload, JWT_SECRET);

      return c.json({
        success: true,
        accessToken, // For compatibility
        token: accessToken,
        requiresPasswordChange: true,
        mustChangePassword: true,
        user: {
          userId: user.id,
          employeeId: user.employeeId,
          role: user.role,
          status: user.status
        }
      });
    }

    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
      exp: Math.floor(Date.now() / 1000) + 60 * 15,
    };
    const accessToken = await sign(payload, JWT_SECRET);

    const refreshTokenPayload = {
      userId: user.id,
      type: 'refresh',
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    };
    const refreshToken = await sign(refreshTokenPayload, JWT_SECRET);

    return c.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId ? user.employeeId.toString() : null
      },
      accessToken,
      refreshToken
    });

  } catch (error) {
    console.error('Login error:', error);
    return c.json({
      success: false,
      message: 'Internal server error'
    }, 500);
  }
});

// 3.5 Refresh Token API
auth.post('/refreshToken', async (c) => {
  try {
    const { refreshToken } = await c.req.json();
    if (!refreshToken) {
      return c.json({ success: false, message: 'Refresh token is required' }, 400);
    }

    let payload: any;
    try {
      payload = await verify(refreshToken, JWT_SECRET, 'HS256');
    } catch (e) {
      return c.json({ success: false, message: 'Invalid or expired refresh token' }, 401);
    }

    if (payload.type !== 'refresh') {
      return c.json({ success: false, message: 'Invalid token type' }, 401);
    }

    const [user] = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
    if (!user) {
      return c.json({ success: false, message: 'User not found' }, 401);
    }

    const newPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
      exp: Math.floor(Date.now() / 1000) + 60 * 15,
    };
    const newAccessToken = await sign(newPayload, JWT_SECRET);

    console.log('newAccessToken generated (strict 7-day rule, no new refresh token issued)');

    return c.json({
      success: true,
      accessToken: newAccessToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 4. /me
auth.get('/me', authMiddleware, async (c) => {
  const user = (c as any).get('user');
  const [dbUser] = await db.select().from(users).where(eq(users.id, user.userId)).limit(1);

  if (!dbUser) {
    return c.json({ success: false, message: 'User not found' }, 404);
  }

  return c.json({
    success: true,
    user: {
      id: dbUser.id.toString(),
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
      employeeId: dbUser.employeeId ? dbUser.employeeId.toString() : null,
      status: dbUser.status,
      mustChangePassword: dbUser.mustChangePassword
    }
  });
});

// 5. /update-password
auth.post('/update-password', authMiddleware, zValidator('json', updatePasswordSchema, onValidationError), async (c) => {
  try {
    const user = (c as any).get('user');
    const { currentPassword, newPassword } = c.req.valid('json');

    const [dbUser] = await db.select().from(users).where(eq(users.id, user.userId)).limit(1);
    if (!dbUser) {
      return c.json({ success: false, message: 'User not found' }, 404);
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, dbUser.password);
    if (!isPasswordValid) {
      return c.json({ success: false, message: 'Invalid current password' }, 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.update(users).set({ 
      password: hashedPassword,
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
      status: 'active',
      passwordSetAt: new Date()
    }).where(eq(users.id, user.userId));
    
    // Issue a new normal JWT
    const [updatedUser] = await db.select().from(users).where(eq(users.id, user.userId)).limit(1);
    
    const payload = {
      userId: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role,
      employeeId: updatedUser.employeeId,
      exp: Math.floor(Date.now() / 1000) + 60 * 15,
    };
    const accessToken = await sign(payload, JWT_SECRET);

    const refreshTokenPayload = {
      userId: updatedUser.id,
      type: 'refresh',
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    };
    const refreshToken = await sign(refreshTokenPayload, JWT_SECRET);

    return c.json({ 
      success: true, 
      message: 'Password updated successfully',
      accessToken,
      refreshToken,
      user: {
        id: updatedUser.id.toString(),
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        employeeId: updatedUser.employeeId ? updatedUser.employeeId.toString() : null
      }
    });
  } catch (error) {
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 6. /delete-account
auth.delete('/delete-account', authMiddleware, async (c) => {
  try {
    const user = (c as any).get('user');
    await db.delete(users).where(eq(users.id, user.userId));
    return c.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 7. Forgot password
auth.post('/forgot-password', generalAuthLimiter, zValidator('json', forgotPasswordSchema, onValidationError), async (c) => {
  try {
    const { email } = c.req.valid('json');
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user) {
      return c.json({ success: false, message: 'Email not registered' }, 404);
    }

    const code = crypto.randomInt(100000, 999999).toString();
    await db.update(users).set({ verificationToken: code }).where(eq(users.id, user.id));
    await sendOTP(user.email, code, 'reset');

    return c.json({ success: true, message: 'OTP sent successfully to your email.' });
  } catch (error) {
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 7.5. Verify Reset OTP API
auth.post('/verify-reset-otp', generalAuthLimiter, async (c) => {
  try {
    const { email, otp } = await c.req.json();
    if (!email || !otp) {
      return c.json({ success: false, message: 'Email and OTP are required' }, 400);
    }
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || user.verificationToken !== otp) {
      return c.json({ success: false, message: 'Invalid or expired OTP' }, 400);
    }
    return c.json({ success: true, message: 'OTP verified successfully' });
  } catch (error) {
    console.error('Verify reset OTP error:', error);
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

// 8. Reset password
auth.post('/reset-password', generalAuthLimiter, zValidator('json', resetPasswordSchema, onValidationError), async (c) => {
  try {
    const { email, code, newPassword } = c.req.valid('json');

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || user.verificationToken !== code) {
      return c.json({ success: false, message: 'Invalid or expired code' }, 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.update(users).set({
      password: hashedPassword,
      verificationToken: null
    }).where(eq(users.id, user.id));

    return c.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    return c.json({ success: false, message: 'Internal server error' }, 500);
  }
});

export default auth
