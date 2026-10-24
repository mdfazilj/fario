import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import KineticWordReveal from '@/components/motion/KineticWordReveal';
import InteractiveRoadmap from '@/components/study/InteractiveRoadmap';
import PracticeQuiz from '@/components/study/PracticeQuiz';
import ProductCard from '@/components/ui/ProductCard';
import {
  GraduationCap,
  Compass,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Code2,
  Database,
  FileText,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

// Dynamic revalidation so CMS edits appear immediately upon page refresh
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    where: { status: 'published' },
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
    orderBy: { sortOrder: 'asc' },
  });

  // 2. Fetch published Roadmaps from database with ordered stages
  const roadmaps = await prisma.roadmap.findMany({
    where: { status: 'published' },
    include: {
      stages: {
        orderBy: { sortOrder: 'asc' },
      },
    },
    orderBy: { sortOrder: 'asc' },
  });

  // 3. Fetch curated companion study resource products
  const companionResources = await prisma.product.findMany({
    where: {
      status: 'published',
      productType: { slug: { not: 'course' } },
    },
    include: { productType: true, category: true, features: true },
    orderBy: { publishedAt: 'desc' },
    take: 4,
  });

  // 4. Fetch related journal essays
  const companionArticles = await prisma.post.findMany({
    where: { status: 'published' },
    include: { category: true },
    orderBy: { publishedAt: 'desc' },
    take: 3,
  });

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-24">
      {/* 1. Page Header with Editorial Hierarchy & Section Navigation */}
      <header className="space-y-6 max-w-4xl">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--evergreen)] font-mono uppercase tracking-wider">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>LEARN · PRACTISE · BUILD</span>
        </div>

        <div className="space-y-3">
          <KineticWordReveal
            text="Courses"
            as="h1"
            className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[var(--ink)] tracking-tight leading-[1.12]"
            delay={0.05}
          />
          <p className="text-lg sm:text-xl text-[var(--slate)] leading-relaxed max-w-2xl font-normal">
            Structured technical roadmaps, focused learning sprints, and interactive self-assessments designed to build lasting capability in software and system craft.
          </p>
        </div>

        {/* Section Navigation Tabs (In Exact Required Order: Courses & Sprints, Roadmaps, Practice Lab, Curated Resources) */}
        <nav
          className="flex flex-wrap items-center gap-2 pt-2"
          aria-label="Courses Platform Navigation"
        >
          <a
            href="#courses"
            className="px-3.5 py-1.5 rounded-control text-xs font-mono font-medium bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors shadow-subtle flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#EE6C57]" aria-hidden="true" />
            <span>01 · Courses</span>
          </a>
          <a
            href="#roadmaps"
            className="px-3.5 py-1.5 rounded-control text-xs font-mono font-medium bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors shadow-subtle flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--evergreen)]" aria-hidden="true" />
            <span>02 · Roadmaps</span>
          </a>
          <a
            href="#lab"
            className="px-3.5 py-1.5 rounded-control text-xs font-mono font-medium bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors shadow-subtle flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#2A9D8F]" aria-hidden="true" />
            <span>03 · Practice Lab</span>
          </a>
          <a
            href="#resources"
            className="px-3.5 py-1.5 rounded-control text-xs font-mono font-medium bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors shadow-subtle flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#6F63E0]" aria-hidden="true" />
            <span>04 · Curated Resources</span>
          </a>
        </nav>
      </header>

      {/* =========================================================================
          FIRST PRIMARY SECTION: COURSES
          (COURSES APPEAR FIRST DIRECTLY AFTER HERO AND SECTION NAVIGATION)
          ========================================================================= */}
      <section id="courses" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <div>
            <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
              01 · Courses
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
              Courses
            </h2>
          </div>
          <p className="text-xs text-[var(--slate)] font-mono max-w-sm sm:text-right">
            Focused, documentation-style learning courses with interactive lesson progression.
          </p>
        </div>

        {/* Real Courses from Database (Clean Cards as requested in Requirement 2) */}
        {courses.length === 0 ? (
          <div className="p-12 text-center bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-xs space-y-3">
            <GraduationCap className="w-8 h-8 text-[var(--slate)] mx-auto opacity-50" />
            <h3 className="font-display font-bold text-lg text-[var(--ink)]">
              No Courses Currently Published
            </h3>
            <p className="text-xs text-[var(--slate)] max-w-sm mx-auto">
              New courses are currently in editorial preparation. Check back soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map((course) => {
              const allTopics = course.phases && course.phases.length > 0
                ? course.phases.flatMap((p) => p.topics || [])
                : course.topics || [];
              const totalTopics = allTopics.length;
              const totalLessons = allTopics.reduce(
                (acc, t) =>
                  acc +
                  (t.subtopics && t.subtopics.length > 0
                    ? t.subtopics.reduce((subAcc, st) => subAcc + (st.lessons?.length || 1), 0)
                    : t.lessons?.length || 1),
                0
              );

              return (
                <div
                  key={course.id}
                  className="overflow-hidden flex flex-col justify-between bg-[var(--paper)] border border-[var(--hairline)] border-l-[3.5px] border-l-[#EE6C57] rounded-panel hover:border-[var(--evergreen)]/50 transition-colors shadow-subtle group"
                >
                  <div>
                    {/* Course Thumbnail - Compact Height */}
                    <div className="relative w-full h-40 sm:h-44 bg-[var(--daylight)] border-b border-[var(--hairline)] overflow-hidden">
                      {course.thumbnail || course.coverImage ? (
                        <img
                          src={course.thumbnail || course.coverImage}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--paper-warm)] p-4 text-center">
                          <GraduationCap className="w-7 h-7 text-[var(--evergreen)] mb-1.5 opacity-80" />
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--slate)] font-bold">
                            {course.category || 'FAIRO Course'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Card Content - Compact Spacing */}
                    <div className="p-4 sm:p-5 space-y-2">
                      {/* Typographic metadata row */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-[var(--slate)]">
                        {course.category && (
                          <span className="font-semibold text-[var(--evergreen)] uppercase tracking-wider">
                            {course.category}
                          </span>
                        )}
                        {course.difficulty && (
                          <>
                            <span className="text-[var(--hairline)]" aria-hidden="true">•</span>
                            <span className="uppercase">{course.difficulty}</span>
                          </>
                        )}
                        {course.duration && !course.duration.toLowerCase().includes('lesson') && (
                          <>
                            <span className="text-[var(--hairline)]" aria-hidden="true">•</span>
                            <span>{course.duration}</span>
                          </>
                        )}
                        {totalLessons > 0 && (
                          <>
                            <span className="text-[var(--hairline)]" aria-hidden="true">•</span>
                            <span className="font-semibold text-[var(--ink)]">{totalLessons} Lessons</span>
                          </>
                        )}
                      </div>

                      {/* Course Title */}
                      <h3 className="font-display font-bold text-lg sm:text-xl text-[var(--ink)] group-hover:text-[var(--evergreen)] transition-colors leading-snug">
                        <Link href={`/courses/${course.slug}`}>{course.title}</Link>
                      </h3>

                      {/* Short Description */}
                      <p className="text-xs text-[var(--slate)] leading-relaxed line-clamp-2">
                        {course.shortDescription}
                      </p>
                    </div>
                  </div>

                  {/* Action Link to open course - Compact Footer */}
                  <div className="px-4 sm:px-5 py-3 border-t border-[var(--hairline)]/60 bg-[var(--daylight)]/30 flex items-center justify-between">
                    <span className="text-xs font-mono text-[var(--slate)]">
                      {totalTopics > 0 ? `${totalTopics} Topics` : 'Self-paced'}
                    </span>
                    <Link
                      href={`/courses/${course.slug}`}
                      className="btn-evergreen px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <span>Open Course</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Curriculum Standards Policy */}
        <div className="p-6 sm:p-7 space-y-2.5 bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-panel shadow-subtle">
          <h4 className="font-mono font-semibold text-xs text-[var(--ink)] uppercase tracking-wider">
            Curriculum Transparency &amp; Standards Policy
          </h4>
          <p className="text-xs text-[var(--slate)] leading-relaxed">
            FAIRO courses are authored as focused technical or writing sprints. We do not claim accredited university degrees, employment placement guarantees, or exaggerated completion figures. All modules, prerequisites, and lesson formats are clearly enumerated on each course detail page.
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECOND PRIMARY SECTION: ROADMAPS
          (ROADMAPS MUST APPEAR IMMEDIATELY AFTER COURSES)
          ========================================================================= */}
      <section id="roadmaps" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <div>
            <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
              02 · Roadmaps
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
              Learning Roadmaps
            </h2>
          </div>
          <p className="text-xs text-[var(--slate)] font-mono max-w-sm sm:text-right">
            Interactive progression paths grounded in real downloadable guides and competency stages.
          </p>
        </div>

        {/* Roadmaps Grid from Database */}
        {roadmaps.length === 0 ? (
          <div className="p-12 text-center bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-xs space-y-3">
            <Compass className="w-8 h-8 text-[var(--slate)] mx-auto opacity-50" />
            <h3 className="font-display font-bold text-lg text-[var(--ink)]">
              No Roadmaps Currently Published
            </h3>
            <p className="text-xs text-[var(--slate)] max-w-sm mx-auto">
              Learning roadmaps are currently undergoing updates.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {roadmaps.map((rm) => {
              // Convert stages to InteractiveRoadmap format
              const formattedStages = (rm.stages || []).map((stg) => {
                let skillsArr: string[] = [];
                try {
                  if (Array.isArray(stg.skills)) {
                    skillsArr = stg.skills;
                  } else if (typeof stg.skills === 'string' && stg.skills.startsWith('[')) {
                    skillsArr = JSON.parse(stg.skills);
                  }
                } catch (e) {
                  skillsArr = [];
                }

                return {
                  num: stg.stageNumber,
                  title: stg.title,
                  desc: stg.description,
                  skills: skillsArr,
                };
              });

              return (
                <InteractiveRoadmap
                  key={rm.id}
                  title={rm.title}
                  badge={rm.badge || 'Technical Path'}
                  badgeColor={rm.badgeColor || '#245C4B'}
                  summary={rm.shortDescription}
                  stages={formattedStages}
                  downloadUrl={rm.downloadUrl || '#'}
                  downloadLabel={rm.downloadLabel || 'Download Guide'}
                  isDownloadFile={rm.isDownloadFile}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* =========================================================================
          PRACTICAL LAB (INTEGRATED BELOW COURSES & ROADMAPS)
          ========================================================================= */}
      <section id="lab" className="space-y-6 scroll-mt-24">
        <div className="border-b border-[var(--hairline)] pb-4">
          <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
            03 · Practice Lab
          </span>
          <h3 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
            Interactive Practice Lab
          </h3>
          <p className="text-sm text-[var(--slate)] mt-1 max-w-2xl leading-relaxed">
            Test your understanding with reviewed questions derived from the SQL and Python curriculum. Instant feedback, concept explanations, and topic filters.
          </p>
        </div>

        <PracticeQuiz />
      </section>

      {/* =========================================================================
          CURATED RESOURCES & COMPANION ESSAYS (INTEGRATED BELOW)
          ========================================================================= */}
      <section id="resources" className="space-y-12 scroll-mt-24">
        {/* Curated Study Resource Catalogue */}
        <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
            <div>
              <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
                04 · Curated Resources
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] mt-0.5">
                Curated Learning Resources
              </h2>
            </div>
            <Link
              href="/stuff"
              className="text-sm font-bold text-[var(--evergreen)] hover:underline inline-flex items-center gap-1 group font-mono"
            >
              Browse all resources{' '}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {companionResources.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>

        {/* Recommended Deep Reading from the Journal */}
        <div className="space-y-6 bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-panel p-6 sm:p-8 shadow-subtle">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
            <div>
              <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
                Deep Reading
              </span>
              <h3 className="font-display font-bold text-xl text-[var(--ink)] mt-0.5">
                Related Essays on System Craft
              </h3>
            </div>
            <Link
              href="/updates"
              className="text-xs font-bold text-[var(--evergreen)] hover:underline font-mono"
            >
              View all essays &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {companionArticles.map((art) => (
              <div key={art.id} className="space-y-2 group">
                <span className="text-[10px] font-mono font-bold text-[var(--slate)] uppercase">
                  {art.category?.name || 'Notes'}
                </span>
                <h4 className="font-display font-bold text-base text-[var(--ink)] group-hover:text-[var(--evergreen)] transition-colors">
                  <Link href={`/updates/${art.slug}`}>{art.title}</Link>
                </h4>
                <p className="text-xs text-[var(--slate)] line-clamp-2 leading-relaxed">
                  {art.excerpt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
