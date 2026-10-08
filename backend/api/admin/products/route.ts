import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const products = await prisma.product.findMany({
    include: {
      productType: true,
      category: true,
      features: { orderBy: { sortOrder: 'asc' } },
      changelog: { orderBy: { releasedAt: 'desc' } },
      waitlists: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const {
      title,
      subtitle,
      slug,
      shortDescription,
      productTypeId,
      categoryId,
      status,
      priceLabel,
      priceAmountMinor,
      version,
      fileSize,
      requirements,
      features,
      thumbnailUrl,
      previewImages,
      availabilityMode,
      downloadFileUrl,
      downloadFileName,
    } = await req.json();

    if (!title || !slug || !productTypeId) {
      return NextResponse.json({ message: 'Title, slug, and product type required' }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        title,
        subtitle: subtitle || '',
        slug,
        shortDescription: shortDescription || '',
        thumbnailUrl: thumbnailUrl || '',
        previewImages: typeof previewImages === 'string' ? previewImages : JSON.stringify(previewImages || []),
        productTypeId,
        categoryId: categoryId || null,
        status: status || 'published',
        availabilityMode: availabilityMode || 'coming_soon',
        downloadFileUrl: downloadFileUrl || '',
        downloadFileName: downloadFileName || '',
        priceLabel: priceLabel || 'Price shown at launch',
        priceAmountMinor: priceAmountMinor ? parseInt(String(priceAmountMinor), 10) : 0,
        version: version || '1.0',
        fileSize: fileSize || '10 MB',
        requirements: requirements || 'PDF Reader',
        publishedAt: status === 'published' ? new Date() : null,
        features: features && Array.isArray(features) ? {
          create: features.map((f: string, idx: number) => ({
            featureText: f,
            sortOrder: idx + 1,
          })),
        } : undefined,
      },
      include: {
        productType: true,
        features: true,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Created Product',
        entityType: 'Product',
        entityId: product.id,
        meta: JSON.stringify({ title: product.title }),
      },
    });

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Product creation failed' }, { status: 500 });
  }
}
