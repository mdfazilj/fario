import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuthApi, signToken, TOKEN_NAME } from '@/lib/auth';
import { validateFullName } from '@/lib/validation';

export async function PATCH(req: Request) {
  try {
    const authResult = await requireAuthApi();
    if ('error' in authResult) {
      return NextResponse.json({ message: authResult.error }, { status: authResult.status });
    }

    const { user: sessionUser } = authResult;
    const body = await req.json();

    const nameResult = validateFullName(body.name);
    if (!nameResult.valid) {
      return NextResponse.json({ message: nameResult.error }, { status: 400 });
    }
    const name = nameResult.value;

    const updatedUser = await prisma.user.update({
      where: { id: sessionUser.userId },
      data: { name },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    // Re-sign token with updated name
    const newToken = signToken({
      userId: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role,
      name: updatedUser.name,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser,
    });

    response.cookies.set(TOKEN_NAME, newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { message: 'Failed to update profile.' },
      { status: 500 }
    );
  }
}
