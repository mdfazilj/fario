import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        productType: true,
        category: true,
        features: { orderBy: { sortOrder: 'asc' } },
        changelog: { orderBy: { releasedAt: 'desc' } },
        waitlists: true,
      },
    });

    if (!product) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Failed to fetch product' }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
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

    const existing = await prisma.product.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    // Update product & update features
    if (features && Array.isArray(features)) {
      await prisma.productFeature.deleteMany({
        where: { productId: params.id },
      });
    }

    const updatedProduct = await prisma.product.update({
      where: { id: params.id },
      data: {
        title,
        subtitle: subtitle ?? existing.subtitle,
        slug,
        shortDescription: shortDescription ?? existing.shortDescription,
        thumbnailUrl: thumbnailUrl ?? existing.thumbnailUrl,
        previewImages: typeof previewImages === 'string' ? previewImages : JSON.stringify(previewImages || []),
        productTypeId,
        categoryId: categoryId || null,
        status: status || existing.status,
        availabilityMode: availabilityMode || existing.availabilityMode,
        downloadFileUrl: downloadFileUrl ?? existing.downloadFileUrl,
        downloadFileName: downloadFileName ?? existing.downloadFileName,
        priceLabel: priceLabel ?? existing.priceLabel,
        priceAmountMinor: priceAmountMinor !== undefined ? parseInt(String(priceAmountMinor), 10) : existing.priceAmountMinor,
        version: version ?? existing.version,
        fileSize: fileSize ?? existing.fileSize,
        requirements: requirements ?? existing.requirements,
        publishedAt: status === 'published' && !existing.publishedAt ? new Date() : existing.publishedAt,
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
        action: 'Updated Product',
        entityType: 'Product',
        entityId: updatedProduct.id,
        meta: JSON.stringify({ title: updatedProduct.title }),
      },
    });

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Product update failed' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const existing = await prisma.product.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    await prisma.product.delete({
      where: { id: params.id },
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Deleted Product',
        entityType: 'Product',
        entityId: params.id,
        meta: JSON.stringify({ title: existing.title }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Product deletion failed' }, { status: 500 });
  }
}
