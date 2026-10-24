import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, hashToken } from '@/lib/auth';
import { validatePassword } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const token = typeof body.token === 'string' ? body.token.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!token) {
      return NextResponse.json(
        { message: 'Password reset token is required.' },
        { status: 400 }
      );
    }

    const passwordResult = validatePassword(password, confirmPassword);
    if (!passwordResult.valid) {
      return NextResponse.json(
        { message: passwordResult.error },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(token);
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!resetRecord || resetRecord.usedAt || resetRecord.expiresAt < new Date()) {
      return NextResponse.json(
        { message: 'This password reset link is invalid or has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    if (!resetRecord.user || resetRecord.user.status !== 'active') {
      return NextResponse.json(
        { message: 'The account associated with this token is inactive.' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);

    // Update user password and mark token used in a transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: {
          passwordHash,
          failedLogins: 0,
          lockedUntil: null,
        },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: {
          usedAt: new Date(),
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Your password has been reset successfully. You can now log in with your new credentials.',
    });
  } catch (error: any) {
    console.error('Password reset error:', error);
    return NextResponse.json(
      { message: 'Failed to reset password. Please try again.' },
      { status: 500 }
    );
  }
}
