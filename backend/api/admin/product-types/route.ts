import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const productTypes = await prisma.productType.findMany({
    orderBy: { sortOrder: 'asc' },
  });

  return NextResponse.json({ productTypes });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const { name, colorHex } = await req.json();

    if (!name || !colorHex) {
      return NextResponse.json({ message: 'Name and color hex are required' }, { status: 400 });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const count = await prisma.productType.count();

    const productType = await prisma.productType.upsert({
      where: { slug },
      update: { colorHex, name },
      create: {
        name,
        slug,
        colorHex,
        sortOrder: count + 1,
      },
    });

    return NextResponse.json({ success: true, productType });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Failed to save product type' }, { status: 500 });
  }
}
