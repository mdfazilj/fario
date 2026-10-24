import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getUnifiedCourseProgress } from '@/lib/courseProgress';
import CourseSidebar, { PhaseItem } from '@/components/courses/CourseSidebar';
import { CourseNavigationProvider } from '@/components/courses/CourseNavigationContext';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface CourseLayoutProps {
  children: React.ReactNode;
  params: {
    courseSlug: string;
  };
}

export default async function CourseLayout({ children, params }: CourseLayoutProps) {
  const { courseSlug } = params;

  // Fetch course with full hierarchy for sidebar navigation
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: {
      phases: {
        where: { status: 'published' },
        orderBy: { sortOrder: 'asc' },
        include: {
          topics: {
            where: { status: 'published' },
            orderBy: { sortOrder: 'asc' },
            include: {
              subtopics: {
                where: { status: 'published' },
                orderBy: { sortOrder: 'asc' },
                include: {
                  lessons: {
                    where: { status: 'published' },
                    orderBy: { sortOrder: 'asc' },
                  },
                },
              },
              lessons: {
                where: { status: 'published' },
                orderBy: { sortOrder: 'asc' },
              },
            },
          },
        },
      },
    },
  });

  if (!course || course.status !== 'published') {
    notFound();
  }

  // Fetch unified server-side student progress
  const progress = await getUnifiedCourseProgress(course.id);
  const sortedPhases = [...(course.phases || [])].sort(
    (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
  );

  return (
    <CourseNavigationProvider
      courseSlug={course.slug}
      phases={sortedPhases as unknown as PhaseItem[]}
    >
      <div className="w-full px-3 sm:px-5 lg:px-6 xl:px-8 py-4 sm:py-6">
        {/* Full-Screen Two-Column Learning Workspace (Layout Optimization) */}
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 xl:gap-8 items-start w-full">
          {/* Left Sidebar (280-320px dedicated width, sticky, independently scrollable) */}
          <CourseSidebar
            courseTitle={course.title}
            courseSlug={course.slug}
            phases={sortedPhases as unknown as PhaseItem[]}
            completedPhases={progress.completedPhases}
            completedLessons={progress.completedLessons}
            isCourseCompleted={progress.isCourseCompleted}
          />

          {/* Right Main Learning Workspace (Expands across all remaining horizontal space) */}
          <main className="flex-1 min-w-0 w-full space-y-6">
            {children}
          </main>
        </div>
      </div>
    </CourseNavigationProvider>
  );
}
