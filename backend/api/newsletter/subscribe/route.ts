import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    let email = '';
    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await req.json();
      email = body.email;
    } else {
      const formData = await req.formData();
      email = formData.get('email') as string;
    }

    if (!email || !email.includes('@')) {
      return NextResponse.json({ message: 'Valid email address required' }, { status: 400 });
    }

    await prisma.subscriber.upsert({
      where: { email },
      update: { status: 'confirmed', confirmedAt: new Date() },
      create: {
        email,
        status: 'confirmed',
        confirmedAt: new Date(),
        source: 'homepage',
      },
    });

    if (contentType.includes('application/json')) {
      return NextResponse.json({ success: true, message: 'Subscribed successfully' });
    } else {
      return NextResponse.redirect(new URL('/?subscribed=true#newsletter', req.url));
    }
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Subscription error' }, { status: 500 });
  }
}
