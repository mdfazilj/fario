import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromCookies } from '@/lib/auth';
import {
  PROGRESS_COOKIE_NAME,
  CourseProgressData,
  DEFAULT_PROGRESS,
  getCourseProgressFromCookie,
  getUnifiedCourseProgress,
  generateCertificateCode,
} from '@/lib/courseProgress';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const courseSlug = searchParams.get('courseSlug');

  let courseId: string | undefined;
  if (courseSlug) {
    const course = await prisma.course.findUnique({
      where: { slug: courseSlug },
      select: { id: true },
    });
    courseId = course?.id;
  }

  const progress = await getUnifiedCourseProgress(courseId);
  return NextResponse.json({ progress });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      action,
      courseSlug,
      phaseSlug,
      topicSlug,
      subtopicSlug,
      score,
      total,
      passingScore = 70,
    } = body;

    const session = getSessionFromCookies();

    // Find course if slug provided
    let course = null;
    if (courseSlug) {
      course = await prisma.course.findUnique({
        where: { slug: courseSlug },
        include: {
          phases: {
            where: { status: 'published' },
            orderBy: { sortOrder: 'asc' },
          },
        },
      });
    }

    const currentProgress = await getUnifiedCourseProgress(course?.id);
    const updated: CourseProgressData = {
      completedPhases: [...currentProgress.completedPhases],
      completedTopics: [...currentProgress.completedTopics],
      completedLessons: [...currentProgress.completedLessons],
      quizScores: { ...currentProgress.quizScores },
      finalQuizAttempt: currentProgress.finalQuizAttempt || null,
      isCourseCompleted: currentProgress.isCourseCompleted || false,
      completedAt: currentProgress.completedAt || null,
    };

    // 1. Complete Lesson
    if (action === 'complete_lesson' && (subtopicSlug || topicSlug)) {
      const target = subtopicSlug || topicSlug;
      if (!updated.completedLessons.includes(target)) {
        updated.completedLessons.push(target);
      }
    }

    // 2. Complete Topic
    if (action === 'complete_topic' && topicSlug) {
      if (!updated.completedTopics.includes(topicSlug)) {
        updated.completedTopics.push(topicSlug);
      }
    }

    // 3. Submit Phase Assessment
    if (action === 'submit_phase_assessment' && phaseSlug) {
      const numScore = typeof score === 'number' ? score : 0;
      const numTotal = typeof total === 'number' && total > 0 ? total : 5;
      const percentage = Math.round((numScore / numTotal) * 100);
      const passed = percentage >= passingScore;

      const previousAttempts = updated.quizScores[phaseSlug]?.attemptsCount || 0;

      updated.quizScores[phaseSlug] = {
        score: numScore,
        total: numTotal,
        percentage,
        passed,
        timestamp: new Date().toISOString(),
        attemptsCount: previousAttempts + 1,
      };

      if (passed && !updated.completedPhases.includes(phaseSlug)) {
        updated.completedPhases.push(phaseSlug);
      }
    }

    let issuedCertCode: string | null = null;

    // 4. Submit Final Graded Assessment
    if (action === 'submit_final_assessment') {
      if (!course) {
        return NextResponse.json({ message: 'Course not found' }, { status: 404 });
      }

      // Verify all phases in course are completed first! (Server-side gating rule)
      const allPhases = course.phases || [];
      const allPhasesPassed = allPhases.every(
        (p) => updated.completedPhases.includes(p.slug) || updated.completedPhases.includes(p.id)
      );

      if (!allPhasesPassed) {
        return NextResponse.json(
          { message: 'Forbidden: All course phases must be completed and passed before attempting the final assessment.' },
          { status: 403 }
        );
      }

      const numScore = typeof score === 'number' ? score : 0;
      const numTotal = typeof total === 'number' && total > 0 ? total : 10;
      const percentage = Math.round((numScore / numTotal) * 100);
      const passed = percentage >= passingScore;
      const completionTimestamp = new Date();

      const previousAttempts = updated.finalQuizAttempt?.attemptsCount || 0;

      updated.finalQuizAttempt = {
        score: numScore,
        total: numTotal,
        percentage,
        passed,
        timestamp: completionTimestamp.toISOString(),
        attemptsCount: previousAttempts + 1,
      };

      if (passed) {
        updated.isCourseCompleted = true;
        updated.completedAt = completionTimestamp.toISOString();

        // If student is authenticated, automatically issue / snapshot the certificate in database!
        if (session && course) {
          try {
            const user = await prisma.user.findUnique({
              where: { id: session.userId },
              select: { id: true, name: true, email: true },
            });

            if (user) {
              const existingCert = await prisma.issuedCertificate.findUnique({
                where: {
                  userId_courseId: {
                    userId: user.id,
                    courseId: course.id,
                  },
                },
              });

              let certCode = existingCert?.certificateCode;
              if (!existingCert) {
                certCode = generateCertificateCode();
                const configSnapshot = typeof course.certificateConfig === 'string'
                  ? (course.certificateConfig || '{}')
                  : JSON.stringify(course.certificateConfig || {});
                try {
                  const resolvedStudentName = (user.name && user.name.trim().length > 0)
                    ? user.name.trim()
                    : (session.name && session.name.trim().length > 0)
                    ? session.name.trim()
                    : (user.email ? user.email.split('@')[0] : 'FAIRO Scholar');

                  await prisma.issuedCertificate.create({
                    data: {
                      certificateCode: certCode,
                      userId: user.id,
                      courseId: course.id,
                      studentName: resolvedStudentName, // Immutable snapshot from profile
                      courseTitle: course.title,
                      completionDate: completionTimestamp, // Authoritative completion timestamp
                      templateUrl: course.certificateTemplateUrl || '/uploads/certificate-template.png',
                      configSnapshot,
                    },
                  });
                } catch (cErr: any) {
                  if (cErr.code === 'P2002') {
                    const raceCert = await prisma.issuedCertificate.findUnique({
                      where: { userId_courseId: { userId: user.id, courseId: course.id } },
                    });
                    if (raceCert) certCode = raceCert.certificateCode;
                  } else {
                    throw cErr;
                  }
                }
              }
              issuedCertCode = certCode;
            }
          } catch (certErr) {
            console.error('Failed to issue certificate on final assessment pass:', certErr);
          }
        } else {
          // Fallback code for guest demo testing
          issuedCertCode = generateCertificateCode();
        }
      }
    }

    // Direct unlock for testing (Strictly restricted to development environment per security rule)
    if (process.env.NODE_ENV !== 'production' && action === 'unlock_phase_direct' && phaseSlug) {
      if (!updated.completedPhases.includes(phaseSlug)) {
        updated.completedPhases.push(phaseSlug);
      }
    }

    // If authenticated user and course exists, persist in database!
    if (session && course) {
      try {
        await prisma.courseEnrollment.upsert({
          where: {
            userId_courseId: {
              userId: session.userId,
              courseId: course.id,
            },
          },
          create: {
            userId: session.userId,
            courseId: course.id,
            completedLessons: JSON.stringify(updated.completedLessons),
            completedTopics: JSON.stringify(updated.completedTopics),
            completedPhases: JSON.stringify(updated.completedPhases),
            phaseQuizAttempts: JSON.stringify(updated.quizScores),
            finalQuizAttempt: updated.finalQuizAttempt ? JSON.stringify(updated.finalQuizAttempt) : null,
            status: updated.isCourseCompleted ? 'completed' : 'in_progress',
            completedAt: updated.completedAt ? new Date(updated.completedAt) : null,
          },
          update: {
            completedLessons: JSON.stringify(updated.completedLessons),
            completedTopics: JSON.stringify(updated.completedTopics),
            completedPhases: JSON.stringify(updated.completedPhases),
            phaseQuizAttempts: JSON.stringify(updated.quizScores),
            finalQuizAttempt: updated.finalQuizAttempt ? JSON.stringify(updated.finalQuizAttempt) : null,
            status: updated.isCourseCompleted ? 'completed' : 'in_progress',
            completedAt: updated.completedAt ? new Date(updated.completedAt) : undefined,
          },
        });
      } catch (dbErr) {
        console.error('Failed to persist course enrollment to DB:', dbErr);
      }
    }

    const responsePayload: any = {
      success: true,
      progress: updated,
      passed: action === 'submit_final_assessment'
        ? !!updated.finalQuizAttempt?.passed
        : (phaseSlug ? !!updated.quizScores[phaseSlug]?.passed : true),
      isCourseCompleted: updated.isCourseCompleted,
    };
    if (issuedCertCode) {
      responsePayload.certificateCode = issuedCertCode;
    }

    const response = NextResponse.json(responsePayload);

    response.cookies.set(PROGRESS_COOKIE_NAME, encodeURIComponent(JSON.stringify(updated)), {
      httpOnly: false,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Failed to update progress' },
      { status: 500 }
    );
  }
}
