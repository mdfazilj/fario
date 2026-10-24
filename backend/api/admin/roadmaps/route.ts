import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const roadmaps = await prisma.roadmap.findMany({
      include: {
        stages: {
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return NextResponse.json({ roadmaps });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Failed to fetch roadmaps' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const {
      title,
      slug,
      shortDescription,
      description,
      coverImage,
      badge,
      badgeColor,
      category,
      difficulty,
      duration,
      downloadUrl,
      downloadLabel,
      isDownloadFile,
      status,
      seoTitle,
      seoDescription,
      stages,
    } = body;

    if (!title || !slug) {
      return NextResponse.json({ message: 'Title and URL slug are required' }, { status: 400 });
    }

    const existing = await prisma.roadmap.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ message: 'A roadmap with this slug already exists' }, { status: 400 });
    }

    const roadmap = await prisma.roadmap.create({
      data: {
        title,
        slug,
        shortDescription: shortDescription || '',
        description: description || '',
        coverImage: coverImage || '',
        badge: badge || 'Technical Path',
        badgeColor: badgeColor || '#245C4B',
        category: category || 'Engineering',
        difficulty: difficulty || 'All Levels',
        duration: duration || '5 Stages',
        downloadUrl: downloadUrl || '',
        downloadLabel: downloadLabel || 'Download Roadmap Guide',
        isDownloadFile: Boolean(isDownloadFile),
        status: status || 'published',
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        publishedAt: status === 'published' ? new Date() : null,
        stages: stages && Array.isArray(stages)
          ? {
              create: stages.map((stg: any, idx: number) => ({
                stageNumber: stg.stageNumber ?? idx + 1,
                title: stg.title || `Stage ${idx + 1}`,
                description: stg.description || '',
                skills: typeof stg.skills === 'string' ? stg.skills : JSON.stringify(stg.skills || []),
                sortOrder: stg.sortOrder ?? idx + 1,
              })),
            }
          : undefined,
      },
      include: {
        stages: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Created Roadmap',
        entityType: 'Roadmap',
        entityId: roadmap.id,
        meta: JSON.stringify({ title: roadmap.title }),
      },
    });

    return NextResponse.json({ success: true, roadmap });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Roadmap creation failed' }, { status: 500 });
  }
}
