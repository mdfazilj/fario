import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi();
  if ('error' in auth) {
    return NextResponse.json({ message: auth.error }, { status: auth.status });
  }

  try {
    const courses = await prisma.course.findMany({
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
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ courses });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Failed to fetch courses' }, { status: 500 });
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

    // Check slug uniqueness
    const existing = await prisma.course.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ message: 'A course with this URL slug already exists' }, { status: 400 });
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

    const course = await prisma.$transaction(async (tx) => {
      const created = await tx.course.create({
        data: {
          title,
          slug,
          thumbnail: thumbnail || '',
          coverImage: coverImage || thumbnail || '',
          shortDescription: shortDescription || '',
          description: description || '',
          category: category || 'Engineering',
          difficulty: difficulty || 'All Levels',
          duration: duration || 'Self-paced',
          learningObjectives: typeof learningObjectives === 'string'
            ? learningObjectives
            : JSON.stringify(learningObjectives || []),
          status: status || 'draft',
          availabilityMode: availabilityMode || 'live',
          requirements: requirements || '',
          version: version || '1.0',
          fileSize: fileSize || '',
          seoTitle: seoTitle || null,
          seoDescription: seoDescription || null,
          sortOrder: sortOrder ?? 0,
          finalAssessmentConfig: typeof finalAssessmentConfig === 'string'
            ? finalAssessmentConfig
            : JSON.stringify(finalAssessmentConfig || {}),
          certificateTemplateUrl: certificateTemplateUrl || '',
          certificateConfig: typeof certificateConfig === 'string'
            ? certificateConfig
            : JSON.stringify(certificateConfig || {}),
          publishedAt: status === 'published' ? new Date() : null,
        },
      });

      // Save hierarchical Phases -> Topics -> Subtopics -> Lessons
      if (phases && Array.isArray(phases)) {
        for (let pIdx = 0; pIdx < phases.length; pIdx++) {
          const p = phases[pIdx];
          const phaseSlug = p.slug || `phase-${pIdx + 1}`;
          const createdPhase = await tx.coursePhase.create({
            data: {
              courseId: created.id,
              title: p.title.trim(),
              slug: phaseSlug,
              description: p.description || '',
              assessmentConfig: typeof p.assessmentConfig === 'string'
                ? p.assessmentConfig
                : JSON.stringify(p.assessmentConfig || {}),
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
                  courseId: created.id,
                  phaseId: createdPhase.id,
                  title: t.title.trim(),
                  slug: topicSlug,
                  description: t.description || '',
                  sortOrder: t.sortOrder ?? tIdx + 1,
                  status: t.status || 'published',
                },
              });

              // If subtopics exist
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
        // Legacy fallback: create a phase for the topics
        const defaultPhase = await tx.coursePhase.create({
          data: {
            courseId: created.id,
            title: 'Curriculum',
            slug: 'curriculum',
            sortOrder: 1,
          },
        });

        for (let tIdx = 0; tIdx < topics.length; tIdx++) {
          const t = topics[tIdx];
          const createdTopic = await tx.courseTopic.create({
            data: {
              courseId: created.id,
              phaseId: defaultPhase.id,
              title: t.title || `Topic ${tIdx + 1}`,
              slug: t.slug || `topic-${tIdx + 1}`,
              description: t.description || '',
              sortOrder: t.sortOrder ?? tIdx + 1,
            },
          });

          if (t.subtopics && Array.isArray(t.subtopics)) {
            for (let stIdx = 0; stIdx < t.subtopics.length; stIdx++) {
              const st = t.subtopics[stIdx];
              const createdSubtopic = await tx.courseSubtopic.create({
                data: {
                  topicId: createdTopic.id,
                  title: st.title || `Subtopic ${stIdx + 1}`,
                  slug: st.slug || `subtopic-${stIdx + 1}`,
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
                      title: l.title || st.title,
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

      return created;
    });

    await prisma.activityLog.create({
      data: {
        userId: auth.user.userId,
        action: 'Created Course',
        entityType: 'Course',
        entityId: course.id,
        meta: JSON.stringify({ title: course.title }),
      },
    });

    const fullCourse = await prisma.course.findUnique({
      where: { id: course.id },
      include: {
        phases: {
          orderBy: { sortOrder: 'asc' },
          include: {
            topics: {
              orderBy: { sortOrder: 'asc' },
              include: {
                subtopics: {
                  orderBy: { sortOrder: 'asc' },
                  include: { lessons: true },
                },
                lessons: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, course: fullCourse });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Course creation failed' }, { status: 500 });
  }
}

