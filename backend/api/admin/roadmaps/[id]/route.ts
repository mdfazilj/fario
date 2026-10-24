import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const roadmap = await prisma.roadmap.findUnique({
      where: { id: params.id },
      include: {
        stages: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!roadmap) {
      return NextResponse.json({ message: 'Roadmap not found' }, { status: 404 });
    }

    return NextResponse.json({ roadmap });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Failed to fetch roadmap' }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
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

    const existing = await prisma.roadmap.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Roadmap not found' }, { status: 404 });
    }

    // Check slug collision
    if (slug !== existing.slug) {
      const collision = await prisma.roadmap.findUnique({ where: { slug } });
      if (collision) {
        return NextResponse.json({ message: 'Another roadmap already uses this slug' }, { status: 400 });
      }
    }

    const isPublishing = status === 'published' && existing.status !== 'published';
    const publishedAt = isPublishing ? new Date() : (status === 'draft' ? null : existing.publishedAt);

    // Update main roadmap record
    const updated = await prisma.roadmap.update({
      where: { id: params.id },
      data: {
        title,
        slug,
        shortDescription: shortDescription ?? existing.shortDescription,
        description: description ?? existing.description,
        coverImage: coverImage ?? existing.coverImage,
        badge: badge ?? existing.badge,
        badgeColor: badgeColor ?? existing.badgeColor,
        category: category ?? existing.category,
        difficulty: difficulty ?? existing.difficulty,
        duration: duration ?? existing.duration,
        downloadUrl: downloadUrl ?? existing.downloadUrl,
        downloadLabel: downloadLabel ?? existing.downloadLabel,
        isDownloadFile: isDownloadFile !== undefined ? Boolean(isDownloadFile) : existing.isDownloadFile,
        status: status || existing.status,
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        publishedAt,
      },
    });

    // Replace stages if provided to maintain explicit ordered database persistence
    if (stages && Array.isArray(stages)) {
      await prisma.roadmapStage.deleteMany({
        where: { roadmapId: params.id },
      });

      for (let idx = 0; idx < stages.length; idx++) {
        const stg = stages[idx];
        await prisma.roadmapStage.create({
          data: {
            roadmapId: params.id,
            stageNumber: stg.stageNumber ?? idx + 1,
            title: stg.title || `Stage ${idx + 1}`,
            description: stg.description || '',
            skills: typeof stg.skills === 'string' ? stg.skills : JSON.stringify(stg.skills || []),
            sortOrder: stg.sortOrder ?? idx + 1,
          },
        });
      }
    }

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Updated Roadmap',
        entityType: 'Roadmap',
        entityId: updated.id,
        meta: JSON.stringify({ title: updated.title, status: updated.status }),
      },
    });

    const fullUpdated = await prisma.roadmap.findUnique({
      where: { id: params.id },
      include: {
        stages: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return NextResponse.json({ success: true, roadmap: fullUpdated });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Roadmap update failed' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const existing = await prisma.roadmap.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Roadmap not found' }, { status: 404 });
    }

    await prisma.roadmap.delete({
      where: { id: params.id },
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Deleted Roadmap',
        entityType: 'Roadmap',
        entityId: params.id,
        meta: JSON.stringify({ title: existing.title }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Roadmap deletion failed' }, { status: 500 });
  }
}
