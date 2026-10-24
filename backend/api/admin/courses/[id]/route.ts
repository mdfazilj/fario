import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const course = await prisma.course.findUnique({
      where: { id: params.id },
      include: {
        phases: {
          orderBy: { sortOrder: 'asc' },
          include: {
            topics: {
              orderBy: { sortOrder: 'asc' },
              include: {
                subtopics: {
                  orderBy: { sortOrder: 'asc' },
                  include: {
                    lessons: {
                      orderBy: { sortOrder: 'asc' },
                    },
                  },
                },
                lessons: {
                  orderBy: { sortOrder: 'asc' },
                },
              },
            },
          },
        },
        topics: {
          orderBy: { sortOrder: 'asc' },
          include: {
            subtopics: {
              orderBy: { sortOrder: 'asc' },
              include: {
                lessons: {
                  orderBy: { sortOrder: 'asc' },
                },
              },
            },
            lessons: {
              orderBy: { sortOrder: 'asc' },
            },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ message: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json({ course });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Failed to fetch course' }, { status: 500 });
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
      thumbnail,
      coverImage,
      shortDescription,
      description,
      category,
      difficulty,
      duration,
      learningObjectives,
      status,
      availabilityMode,
      requirements,
      version,
      fileSize,
      seoTitle,
      seoDescription,
      sortOrder,
      finalAssessmentConfig,
      certificateTemplateUrl,
      certificateConfig,
      phases,
      topics,
    } = body;

    if (!title || !slug) {
      return NextResponse.json({ message: 'Title and URL slug are required' }, { status: 400 });
    }

    const existing = await prisma.course.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Course not found' }, { status: 404 });
    }

    // Check slug uniqueness if changed
    if (slug !== existing.slug) {
      const slugCollision = await prisma.course.findUnique({ where: { slug } });
      if (slugCollision) {
        return NextResponse.json({ message: 'Another course already uses this slug' }, { status: 400 });
      }
    }

    // Validate required titles in phases & topics & subtopics
    if (phases && Array.isArray(phases)) {
      for (const p of phases) {
        if (!p.title || !p.title.trim()) {
          return NextResponse.json({ message: 'Every phase must have a valid title entered by administrator' }, { status: 400 });
        }
        if (p.topics && Array.isArray(p.topics)) {
          for (const t of p.topics) {
            if (!t.title || !t.title.trim()) {
              return NextResponse.json({ message: 'Every topic must have a valid title entered by administrator' }, { status: 400 });
            }
            if (t.subtopics && Array.isArray(t.subtopics)) {
              for (const st of t.subtopics) {
                if (!st.title || !st.title.trim()) {
                  return NextResponse.json({ message: 'Every subtopic must have a valid title entered by administrator' }, { status: 400 });
                }
              }
            }
          }
        }
      }
    }

    const isPublishing = status === 'published' && existing.status !== 'published';
    const publishedAt = isPublishing ? new Date() : (status === 'draft' ? null : existing.publishedAt);

    // Update main course record
    const updated = await prisma.course.update({
      where: { id: params.id },
      data: {
        title,
        slug,
        thumbnail: thumbnail !== undefined ? thumbnail : existing.thumbnail,
        coverImage: coverImage !== undefined ? coverImage : existing.coverImage,
        shortDescription: shortDescription ?? existing.shortDescription,
        description: description ?? existing.description,
        category: category ?? existing.category,
        difficulty: difficulty ?? existing.difficulty,
        duration: duration ?? existing.duration,
        learningObjectives: typeof learningObjectives === 'string'
          ? learningObjectives
          : (learningObjectives ? JSON.stringify(learningObjectives) : existing.learningObjectives),
        status: status || existing.status,
        availabilityMode: availabilityMode || existing.availabilityMode,
        requirements: requirements ?? existing.requirements,
        version: version ?? existing.version,
        fileSize: fileSize ?? existing.fileSize,
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        sortOrder: sortOrder ?? existing.sortOrder,
        finalAssessmentConfig: finalAssessmentConfig !== undefined
          ? (typeof finalAssessmentConfig === 'string' ? finalAssessmentConfig : JSON.stringify(finalAssessmentConfig))
          : existing.finalAssessmentConfig,
        certificateTemplateUrl: certificateTemplateUrl !== undefined
          ? certificateTemplateUrl
          : existing.certificateTemplateUrl,
        certificateConfig: certificateConfig !== undefined
          ? (typeof certificateConfig === 'string' ? certificateConfig : JSON.stringify(certificateConfig))
          : existing.certificateConfig,
        publishedAt,
      },
    });

    // Use transaction for atomic curriculum update so failure never leaves inconsistent data
    await prisma.$transaction(async (tx) => {
      // If phases were provided, replace them to preserve explicit ordered database persistence
      if (phases && Array.isArray(phases)) {
        // Delete existing topics and phases (cascades to subtopics and lessons)
        await tx.courseTopic.deleteMany({
          where: { courseId: params.id },
        });
        await tx.coursePhase.deleteMany({
          where: { courseId: params.id },
        });

        // Insert updated phases, topics, subtopics, and lessons
        for (let pIdx = 0; pIdx < phases.length; pIdx++) {
          const p = phases[pIdx];
          const phaseSlug = p.slug || `phase-${pIdx + 1}`;

          const createdPhase = await tx.coursePhase.create({
            data: {
              courseId: params.id,
              title: p.title.trim(),
              slug: phaseSlug,
              description: p.description || '',
              assessmentConfig: p.assessmentConfig !== undefined
                ? (typeof p.assessmentConfig === 'string' ? p.assessmentConfig : JSON.stringify(p.assessmentConfig))
                : '',
              sortOrder: p.sortOrder ?? pIdx + 1,
              status: p.status || 'published',
            },
          });

          if (p.topics && Array.isArray(p.topics)) {
            for (let tIdx = 0; tIdx < p.topics.length; tIdx++) {
              const t = p.topics[tIdx];
              const topicSlug = t.slug || `topic-${tIdx + 1}`;

              const createdTopic = await tx.courseTopic.create({
                data: {
                  courseId: params.id,
                  phaseId: createdPhase.id,
                  title: t.title.trim(),
                  slug: topicSlug,
                  description: t.description || '',
                  sortOrder: t.sortOrder ?? tIdx + 1,
                  status: t.status || 'published',
                },
              });

              // If topic has subtopics
              if (t.subtopics && Array.isArray(t.subtopics) && t.subtopics.length > 0) {
                for (let stIdx = 0; stIdx < t.subtopics.length; stIdx++) {
                  const st = t.subtopics[stIdx];
                  const subtopicSlug = st.slug || `subtopic-${stIdx + 1}`;

                  const createdSubtopic = await tx.courseSubtopic.create({
                    data: {
                      topicId: createdTopic.id,
                      title: st.title.trim(),
                      slug: subtopicSlug,
                      description: st.description || '',
                      sortOrder: st.sortOrder ?? stIdx + 1,
                      status: st.status || 'published',
                    },
                  });

                  if (st.lessons && Array.isArray(st.lessons)) {
                    for (let lIdx = 0; lIdx < st.lessons.length; lIdx++) {
                      const l = st.lessons[lIdx];
                      await tx.courseLesson.create({
                        data: {
                          subtopicId: createdSubtopic.id,
                          title: l.title || st.title.trim(),
                          slug: l.slug || subtopicSlug,
                          duration: l.duration || '10 mins',
                          excerpt: l.excerpt || '',
                          contentHtml: l.contentHtml || '',
                          contentJson: typeof l.contentJson === 'string' ? l.contentJson : JSON.stringify(l.contentJson || {}),
                          videoUrl: l.videoUrl || '',
                          downloadUrl: l.downloadUrl || '',
                          downloadLabel: l.downloadLabel || '',
                          practiceQuestions: typeof l.practiceQuestions === 'string'
                            ? l.practiceQuestions
                            : JSON.stringify(l.practiceQuestions || []),
                          sortOrder: l.sortOrder ?? lIdx + 1,
                          status: l.status || 'published',
                        },
                      });
                    }
                  }
                }
              } else if (t.lessons && Array.isArray(t.lessons)) {
                // Topic has direct lesson content (no subtopics)
                for (let lIdx = 0; lIdx < t.lessons.length; lIdx++) {
                  const l = t.lessons[lIdx];
                  await tx.courseLesson.create({
                    data: {
                      topicId: createdTopic.id,
                      title: l.title || t.title.trim(),
                      slug: l.slug || topicSlug,
                      duration: l.duration || '10 mins',
                      excerpt: l.excerpt || '',
                      contentHtml: l.contentHtml || '',
                      contentJson: typeof l.contentJson === 'string' ? l.contentJson : JSON.stringify(l.contentJson || {}),
                      videoUrl: l.videoUrl || '',
                      downloadUrl: l.downloadUrl || '',
                      downloadLabel: l.downloadLabel || '',
                      practiceQuestions: typeof l.practiceQuestions === 'string'
                        ? l.practiceQuestions
                        : JSON.stringify(l.practiceQuestions || []),
                      sortOrder: l.sortOrder ?? lIdx + 1,
                      status: l.status || 'published',
                    },
                  });
                }
              }
            }
          }
        }
      } else if (topics && Array.isArray(topics)) {
        // Legacy fallback
        await tx.courseTopic.deleteMany({
          where: { courseId: params.id },
        });
        await tx.coursePhase.deleteMany({
          where: { courseId: params.id },
        });

        const defaultPhase = await tx.coursePhase.create({
          data: {
            courseId: params.id,
            title: 'Curriculum',
            slug: 'curriculum',
            sortOrder: 1,
          },
        });

        for (let tIdx = 0; tIdx < topics.length; tIdx++) {
          const t = topics[tIdx];
          const topicSlug = t.slug || `topic-${tIdx + 1}`;

          const createdTopic = await tx.courseTopic.create({
            data: {
              courseId: params.id,
              phaseId: defaultPhase.id,
              title: t.title || `Topic ${tIdx + 1}`,
              slug: topicSlug,
              description: t.description || '',
              sortOrder: t.sortOrder ?? tIdx + 1,
            },
          });

          if (t.subtopics && Array.isArray(t.subtopics)) {
            for (let stIdx = 0; stIdx < t.subtopics.length; stIdx++) {
              const st = t.subtopics[stIdx];
              const subtopicSlug = st.slug || `subtopic-${stIdx + 1}`;

              const createdSubtopic = await tx.courseSubtopic.create({
                data: {
                  topicId: createdTopic.id,
                  title: st.title || `Subtopic ${stIdx + 1}`,
                  slug: subtopicSlug,
                  description: st.description || '',
                  sortOrder: st.sortOrder ?? stIdx + 1,
                },
              });

              if (st.lessons && Array.isArray(st.lessons)) {
                for (let lIdx = 0; lIdx < st.lessons.length; lIdx++) {
                  const l = st.lessons[lIdx];
                  await tx.courseLesson.create({
                    data: {
                      subtopicId: createdSubtopic.id,
                      title: l.title || `Lesson ${lIdx + 1}`,
                      slug: l.slug || `lesson-${lIdx + 1}`,
                      duration: l.duration || '10 mins',
                      excerpt: l.excerpt || '',
                      contentHtml: l.contentHtml || '',
                      contentJson: typeof l.contentJson === 'string' ? l.contentJson : JSON.stringify(l.contentJson || {}),
                      videoUrl: l.videoUrl || '',
                      downloadUrl: l.downloadUrl || '',
                      downloadLabel: l.downloadLabel || '',
                      practiceQuestions: typeof l.practiceQuestions === 'string'
                        ? l.practiceQuestions
                        : JSON.stringify(l.practiceQuestions || []),
                      sortOrder: l.sortOrder ?? lIdx + 1,
                      status: l.status || 'published',
                    },
                  });
                }
              }
            }
          }
        }
      }
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Updated Course',
        entityType: 'Course',
        entityId: updated.id,
        meta: JSON.stringify({ title: updated.title, status: updated.status }),
      },
    });

    const fullCourse = await prisma.course.findUnique({
      where: { id: params.id },
      include: {
        phases: {
          orderBy: { sortOrder: 'asc' },
          include: {
            topics: {
              orderBy: { sortOrder: 'asc' },
              include: {
                subtopics: {
                  orderBy: { sortOrder: 'asc' },
                  include: {
                    lessons: {
                      orderBy: { sortOrder: 'asc' },
                    },
                  },
                },
                lessons: {
                  orderBy: { sortOrder: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, course: fullCourse });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Course update failed' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const existing = await prisma.course.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Course not found' }, { status: 404 });
    }

    const body = await req.json();
    const updateData: any = {};

    if (body.status !== undefined) {
      updateData.status = body.status;
      if (body.status === 'published' && existing.status !== 'published') {
        updateData.publishedAt = new Date();
      } else if (body.status === 'draft') {
        updateData.publishedAt = null;
      }
    }

    if (body.title !== undefined) updateData.title = body.title.trim();
    if (body.category !== undefined) updateData.category = body.category;
    if (body.difficulty !== undefined) updateData.difficulty = body.difficulty;
    if (body.duration !== undefined) updateData.duration = body.duration;
    if (body.shortDescription !== undefined) updateData.shortDescription = body.shortDescription;
    if (body.thumbnail !== undefined) updateData.thumbnail = body.thumbnail;
    if (body.coverImage !== undefined) updateData.coverImage = body.coverImage;
    if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder;

    const updated = await prisma.course.update({
      where: { id: params.id },
      data: updateData,
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: `Patched Course (${Object.keys(updateData).join(', ')})`,
        entityType: 'Course',
        entityId: updated.id,
        meta: JSON.stringify(updateData),
      },
    });

    return NextResponse.json({ success: true, course: updated });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Failed to patch course' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const existing = await prisma.course.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ message: 'Course not found' }, { status: 404 });
    }

    await prisma.course.delete({
      where: { id: params.id },
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Deleted Course',
        entityType: 'Course',
        entityId: params.id,
        meta: JSON.stringify({ title: existing.title }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Course deletion failed' }, { status: 500 });
  }
}
