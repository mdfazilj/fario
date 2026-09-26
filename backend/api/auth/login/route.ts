import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { comparePassword, signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== 'active') {
      return NextResponse.json({ message: 'Invalid credentials or account locked' }, { status: 401 });
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      // Increment failed logins
      await prisma.user.update({
        where: { id: user.id },
        data: { failedLogins: user.failedLogins + 1 },
      });
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // Reset failed logins & update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLogins: 0, lastLoginAt: new Date() },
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
        action: 'Admin Login',
        entityType: 'User',
        entityId: user.id,
      },
    });

    const response = NextResponse.json({ success: true, user: { name: user.name, email: user.email, role: user.role } });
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
