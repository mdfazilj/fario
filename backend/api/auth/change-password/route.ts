import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuthApi, comparePassword, hashPassword } from '@/lib/auth';
import { validatePassword } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const authResult = await requireAuthApi();
    if ('error' in authResult) {
      return NextResponse.json({ message: authResult.error }, { status: authResult.status });
    }

    const { user: sessionUser } = authResult;
    const body = await req.json();
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!currentPassword) {
      return NextResponse.json(
        { message: 'Current password is required.' },
        { status: 400 }
      );
    }

    const passwordResult = validatePassword(newPassword, confirmPassword);
    if (!passwordResult.valid) {
      return NextResponse.json(
        { message: passwordResult.error },
        { status: 400 }
      );
    }

    if (newPassword === currentPassword) {
      return NextResponse.json(
        { message: 'New password must be different from your current password.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.userId },
    });

    if (!user) {
      return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    }

    const isCurrentValid = await comparePassword(currentPassword, user.passwordHash);
    if (!isCurrentValid) {
      return NextResponse.json(
        { message: 'Current password is incorrect.' },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newHash,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error: any) {
    console.error('Change password error:', error);
    return NextResponse.json(
      { message: 'Failed to change password. Please try again.' },
      { status: 500 }
    );
  }
}
