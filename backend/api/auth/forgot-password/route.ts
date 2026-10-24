import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generateResetToken, hashToken } from '@/lib/auth';
import { validateEmail } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const emailResult = validateEmail(body.email);

    if (!emailResult.valid) {
      return NextResponse.json(
        { message: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    const email = emailResult.value;

    // Always respond with the same message to prevent email enumeration
    const genericResponse = NextResponse.json({
      success: true,
      message: 'If an account exists with this email address, password reset instructions have been sent.',
    });

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || user.status !== 'active') {
      return genericResponse;
    }

    // Invalidate existing unused tokens for this user
    await prisma.passwordResetToken.deleteMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
    });

    // Generate secure random token and store hash
    const rawToken = generateResetToken();
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    // In local / development environment, log the reset URL clearly
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const resetUrl = `${origin}/reset-password?token=${rawToken}`;
    console.log(`\n======================================================`);
    console.log(`[PASSWORD RESET] For ${user.email} (${user.name}):`);
    console.log(`Reset link: ${resetUrl}`);
    console.log(`Expires: ${expiresAt.toISOString()}`);
    console.log(`======================================================\n`);

    return genericResponse;
  } catch (error: any) {
    console.error('Password reset request error:', error);
    return NextResponse.json(
      { message: 'Unable to process your request. Please try again later.' },
      { status: 500 }
    );
  }
}
