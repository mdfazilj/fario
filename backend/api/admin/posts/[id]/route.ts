import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const post = await prisma.post.findUnique({
      where: { id: params.id },
      include: { category: true, author: true },
    });

    if (!post) {
      return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Failed to fetch post' }, { status: 500 });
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
      slug,
      contentHtml,
      excerpt,
      categoryId,
      status,
      seoTitle,
      seoDescription,
      readingMinutes,
      scheduledAt,
      featuredImageId,
    } = await req.json();

    if (!title || !slug) {
      return NextResponse.json({ message: 'Title and slug required' }, { status: 400 });
    }

    const existing = await prisma.post.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }

    const post = await prisma.post.update({
      where: { id: params.id },
      data: {
        title,
        slug,
        contentHtml: contentHtml ?? existing.contentHtml,
        excerpt: excerpt ?? existing.excerpt,
        categoryId: categoryId || null,
        status: status || existing.status,
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        readingMinutes: readingMinutes ? parseInt(String(readingMinutes), 10) : existing.readingMinutes,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        featuredImageId: featuredImageId || null,
        publishedAt: status === 'published' && !existing.publishedAt ? new Date() : existing.publishedAt,
      },
    });

    // Save revision record
    await prisma.postRevision.create({
      data: {
        postId: post.id,
        contentJson: '{}',
        title: post.title,
        savedBy: auth.user.name,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Updated Post',
        entityType: 'Post',
        entityId: post.id,
        meta: JSON.stringify({ title: post.title }),
      },
    });

    return NextResponse.json({ success: true, post });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Post update failed' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const existing = await prisma.post.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }

    await prisma.post.delete({
      where: { id: params.id },
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Deleted Post',
        entityType: 'Post',
        entityId: params.id,
        meta: JSON.stringify({ title: existing.title }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Post deletion failed' }, { status: 500 });
  }
}
