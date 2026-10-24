import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, signToken, TOKEN_NAME } from '@/lib/auth';
import { validateFullName, validateEmail, validatePassword } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const nameResult = validateFullName(body.name);
    if (!nameResult.valid) {
      return NextResponse.json({ message: nameResult.error }, { status: 400 });
    }

    const emailResult = validateEmail(body.email);
    if (!emailResult.valid) {
      return NextResponse.json({ message: emailResult.error }, { status: 400 });
    }

    const passwordResult = validatePassword(body.password, body.confirmPassword);
    if (!passwordResult.valid) {
      return NextResponse.json({ message: passwordResult.error }, { status: 400 });
    }

    const name = nameResult.value;
    const email = emailResult.value;
    const password = body.password;

    // Check duplicate account
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'An account with this email address already exists. Please log in instead.' },
        { status: 409 }
      );
    }

    // Hash password and persist user
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'user',
        status: 'active',
      },
    });

    // Create session token
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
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

    response.cookies.set(TOKEN_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Registration failed. Please try again later.' },
      { status: 500 }
    );
  }
}
