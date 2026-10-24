import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { comparePassword, signToken } from '@/lib/auth';
import { validateEmail } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;

    const emailResult = validateEmail(email);
    if (!emailResult.valid) {
      return NextResponse.json({ message: 'Invalid email or password.' }, { status: 400 });
    }

    if (typeof password !== 'string' || !password) {
      return NextResponse.json({ message: 'Password is required.' }, { status: 400 });
    }

    const cleanEmail = emailResult.value;
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });

    if (!user) {
      return NextResponse.json({ message: 'Invalid email or password.' }, { status: 401 });
    }

    if (user.status !== 'active') {
      return NextResponse.json({ message: 'Account is deactivated. Please contact support.' }, { status: 403 });
    }

    // Check account lockout
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const minutesRemaining = Math.max(1, Math.ceil((user.lockedUntil.getTime() - Date.now()) / (60 * 1000)));
      return NextResponse.json(
        { message: `Account temporarily locked due to multiple failed login attempts. Please try again in ${minutesRemaining} minute(s) or reset your password.` },
        { status: 423 }
      );
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      const newFailedLogins = (user.failedLogins || 0) + 1;
      const isLockTriggered = newFailedLogins >= 5;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLogins: newFailedLogins,
          lockedUntil: isLockTriggered ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });

      if (isLockTriggered) {
        return NextResponse.json(
          { message: 'Too many failed login attempts. Account temporarily locked for 15 minutes.' },
          { status: 423 }
        );
      }

      return NextResponse.json({ message: 'Invalid email or password.' }, { status: 401 });
    }

    // Reset failed logins & update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    // Log login activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: user.role === 'admin' ? 'Admin Login' : 'User Login',
        entityType: 'User',
        entityId: user.id,
      },
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    response.cookies.set('fairo_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Login error' }, { status: 500 });
  }
}
