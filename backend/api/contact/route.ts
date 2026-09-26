import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ message: 'All fields required' }, { status: 400 });
    }

    await prisma.contactMessage.create({
      data: {
        name,
        email,
        message,
        status: 'unread',
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Contact error' }, { status: 500 });
  }
}
