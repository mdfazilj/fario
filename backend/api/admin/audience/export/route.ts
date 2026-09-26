import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'subscribers';

  let csvContent = '';
  let filename = 'export.csv';

  if (type === 'waitlist') {
    filename = 'fairo-waitlist.csv';
    const entries = await prisma.waitlistEntry.findMany({
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });
    csvContent = 'Email,Product Title,Product Slug,Created At\n';
    entries.forEach((e) => {
      csvContent += `"${e.email}","${e.product.title}","${e.product.slug}","${e.createdAt.toISOString()}"\n`;
    });
  } else {
    filename = 'fairo-subscribers.csv';
    const subscribers = await prisma.subscriber.findMany({
      orderBy: { createdAt: 'desc' },
    });
    csvContent = 'Email,Status,Source,Created At\n';
    subscribers.forEach((s) => {
      csvContent += `"${s.email}","${s.status}","${s.source}","${s.createdAt.toISOString()}"\n`;
    });
  }

  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
