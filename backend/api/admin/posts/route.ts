import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  const posts = await prisma.post.findMany({
    include: { category: true, author: true },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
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

    const post = await prisma.post.create({
      data: {
        title,
        slug,
        contentHtml: contentHtml || '',
        excerpt: excerpt || '',
        categoryId: categoryId || null,
        status: status || 'draft',
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        readingMinutes: readingMinutes ? parseInt(readingMinutes, 10) : 3,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        featuredImageId: featuredImageId || null,
        authorId: auth.user.userId,
        publishedAt: status === 'published' ? new Date() : null,
      },
    });

    // Create revision save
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
        action: 'Created Post',
        entityType: 'Post',
        entityId: post.id,
        meta: JSON.stringify({ title: post.title }),
      },
    });

    return NextResponse.json({ success: true, post });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Post creation failed' }, { status: 500 });
  }
}
