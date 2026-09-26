import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const mediaList = await prisma.media.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ mediaList });
}
