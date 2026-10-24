'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  Plus,
  Search,
  Edit,
  Trash2,
  ExternalLink,
  BookOpen,
  Clock,
  Layers,
  AlertCircle,
  Loader2,
  FolderTree,
  CheckCircle2,
  Eye,
  Filter,
  Check,
  X,
  FileCode,
  Award,
  Video,
  FileText,
  Calendar,
} from 'lucide-react';

interface CourseLesson {
  id: string;
  title: string;
  slug?: string;
  duration?: string;
  videoUrl?: string;
  downloadUrl?: string;
  practiceQuestions?: string | any[];
}

interface CourseSubtopic {
  id: string;
  title: string;
  slug: string;
  lessons: CourseLesson[];
}

interface CourseTopic {
  id: string;
  title: string;
  slug: string;
  subtopics: CourseSubtopic[];
  lessons?: CourseLesson[];
}

interface CoursePhase {
  id: string;
  title: string;
  slug: string;
  topics: CourseTopic[];
  assessmentConfig?: string | any;
}

interface Course {
  id: string;
  title: string;
  slug: string;
  thumbnail?: string;
  coverImage?: string;
  shortDescription: string;
  category: string;
  difficulty: string;
  duration: string;
  status: string;
  phases?: CoursePhase[];
  topics?: CourseTopic[];
  publishedAt?: string;
  updatedAt: string;
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Quick Status Toggling
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // View Structure Modal State
  const [inspectingCourse, setInspectingCourse] = useState<Course | null>(null);

  // Feedback Notification
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/courses');
      const data = await res.json();
      if (data.courses) {
        setCourses(data.courses);
      }
    } catch (e) {
      console.error('Failed to load courses', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const showNotification = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedbackMsg({ text, type });
    setTimeout(() => {
      setFeedbackMsg(null);
    }, 3500);
  };

  // Quick Toggle Status (Publish / Unpublish) via PATCH
  const handleToggleStatus = async (course: Course) => {
    setTogglingId(course.id);
    const newStatus = course.status === 'published' ? 'draft' : 'published';

    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update publication status');
      }

      setCourses(
        courses.map((c) =>
          c.id === course.id ? { ...c, status: newStatus, updatedAt: new Date().toISOString() } : c
        )
      );

      showNotification(
        newStatus === 'published'
          ? `"${course.title}" is now published and live on the student portal.`
          : `"${course.title}" has been unpublished and saved as draft.`
      );
    } catch (err: any) {
      showNotification(err.message || 'Network error updating course', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/courses/${deletingId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setCourses(courses.filter((c) => c.id !== deletingId));
        showNotification('Course and all curriculum milestones deleted successfully.');
        setDeletingId(null);
      } else {
        const data = await res.json();
        showNotification(data.message || 'Failed to delete course', 'error');
      }
    } catch (e) {
      showNotification('Network error while deleting course', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Categories list
  const categories = Array.from(new Set(courses.map((c) => c.category || 'General')));

  // Computed metrics
  const totalCourses = courses.length;
  const publishedCourses = courses.filter((c) => c.status === 'published').length;
  const draftCourses = courses.filter((c) => c.status === 'draft').length;
  const totalLessons = courses.reduce((acc, c) => {
    const allTopics = c.phases && c.phases.length > 0 ? c.phases.flatMap((p) => p.topics || []) : c.topics || [];
    return (
      acc +
      allTopics.reduce(
        (tAcc, t) =>
          tAcc +
          (t.subtopics && t.subtopics.length > 0
            ? t.subtopics.reduce((stAcc, st) => stAcc + (st.lessons?.length || 1), 0)
            : t.lessons?.length || 1),
        0
      )
    );
  }, 0);

  const filtered = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase()) ||
      (c.category && c.category.toLowerCase().includes(search.toLowerCase())) ||
      (c.shortDescription && c.shortDescription.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'all' ? true : c.status.toLowerCase() === statusFilter;
    const matchesCategory = categoryFilter === 'all' ? true : c.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-[var(--mint)] text-[var(--evergreen)]">
              <GraduationCap className="w-5 h-5" />
            </span>
            <h1 className="font-display font-bold text-2xl text-[var(--ink)]">Course Management</h1>
          </div>
          <p className="text-xs text-[var(--slate)] mt-1">
            Author, structure, preview, and publish documentation-style courses, hierarchical curriculum, and interactive lessons.
          </p>
        </div>

        <Link
          href="/admin/courses/new"
          className="btn-evergreen px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Course</span>
        </Link>
      </div>

      {/* Floating Feedback Notification */}
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-control text-xs font-semibold flex items-center justify-between gap-2 shadow-sm animate-in fade-in duration-150 ${
            feedbackMsg.type === 'success'
              ? 'bg-[var(--mint)] border border-[var(--evergreen)]/20 text-[var(--evergreen)]'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--evergreen)]" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button type="button" onClick={() => setFeedbackMsg(null)} className="p-1 hover:opacity-75">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card-tactile p-4 bg-[var(--paper)] border border-[var(--hairline)] space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--slate)] block font-bold">
            Total Courses
          </span>
          <span className="font-display font-bold text-2xl text-[var(--ink)]">{totalCourses}</span>
        </div>
        <div className="card-tactile p-4 bg-[var(--paper)] border border-[var(--hairline)] space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--evergreen)] block font-bold">
            Published Live
          </span>
          <span className="font-display font-bold text-2xl text-[var(--evergreen)]">{publishedCourses}</span>
        </div>
        <div className="card-tactile p-4 bg-[var(--paper)] border border-[var(--hairline)] space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 block font-bold">
            Drafts in Progress
          </span>
          <span className="font-display font-bold text-2xl text-amber-700">{draftCourses}</span>
        </div>
        <div className="card-tactile p-4 bg-[var(--paper)] border border-[var(--hairline)] space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--slate)] block font-bold">
            Total Lessons
          </span>
          <span className="font-display font-bold text-2xl text-[var(--ink)]">{totalLessons}</span>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--slate)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by course title, slug, or description..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded-control focus:border-[var(--evergreen)] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter Dropdown */}
          {categories.length > 1 && (
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[var(--slate)]" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded-control font-mono outline-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Status Filter Buttons */}
          <div className="flex items-center gap-1 font-mono text-xs">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-control font-bold transition-colors cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-[var(--ink)] text-white'
                  : 'bg-[var(--paper)] border border-[var(--hairline)] text-[var(--slate)] hover:text-[var(--ink)]'
              }`}
            >
              All ({courses.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('published')}
              className={`px-3 py-1.5 rounded-control font-bold transition-colors cursor-pointer ${
                statusFilter === 'published'
                  ? 'bg-[var(--evergreen)] text-white'
                  : 'bg-[var(--paper)] border border-[var(--hairline)] text-[var(--slate)] hover:text-[var(--ink)]'
              }`}
            >
              Published ({publishedCourses})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('draft')}
              className={`px-3 py-1.5 rounded-control font-bold transition-colors cursor-pointer ${
                statusFilter === 'draft'
                  ? 'bg-amber-600 text-white'
                  : 'bg-[var(--paper)] border border-[var(--hairline)] text-[var(--slate)] hover:text-[var(--ink)]'
              }`}
            >
              Drafts ({draftCourses})
            </button>
          </div>
        </div>
      </div>

      {/* Courses Grid List */}
      {loading ? (
        <div className="p-16 text-center text-xs text-[var(--slate)] font-mono flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--evergreen)]" />
          <span>Loading course catalog...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-tactile p-12 text-center space-y-3 bg-[var(--paper)] border border-[var(--hairline)]">
          <GraduationCap className="w-10 h-10 text-[var(--slate)] mx-auto opacity-40" />
          <h3 className="font-display font-bold text-base text-[var(--ink)]">No courses found</h3>
          <p className="text-xs text-[var(--slate)] max-w-sm mx-auto">
            {search || statusFilter !== 'all' || categoryFilter !== 'all'
              ? 'Try adjusting your search criteria or filter options.'
              : 'Create your first course to make it visible on the public Courses platform.'}
          </p>
          <Link href="/admin/courses/new" className="btn-evergreen px-4 py-2 text-xs font-bold inline-block mt-2">
            + Create First Course
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const allTopics =
              course.phases && course.phases.length > 0 ? course.phases.flatMap((p) => p.topics || []) : course.topics || [];
            const totalPhasesCount = course.phases?.length || 0;
            const totalTopicsCount = allTopics.length;
            const totalSubtopicsCount = allTopics.reduce((acc, t) => acc + (t.subtopics?.length || 0), 0);
            const totalLessonsCount = allTopics.reduce(
              (acc, t) =>
                acc +
                (t.subtopics && t.subtopics.length > 0
                  ? t.subtopics.reduce((subAcc, st) => subAcc + (st.lessons?.length || 1), 0)
                  : t.lessons?.length || 1),
              0
            );

            const isPublished = course.status === 'published';
            const isToggling = togglingId === course.id;

            return (
              <div
                key={course.id}
                className="card-tactile overflow-hidden bg-[var(--paper)] flex flex-col justify-between border-t-4 shadow-xs hover:border-[var(--evergreen)]/40 transition-all"
                style={{ borderTopColor: isPublished ? '#245C4B' : '#D97706' }}
              >
                <div>
                  {/* Thumbnail Banner */}
                  {course.thumbnail || course.coverImage ? (
                    <div className="w-full h-36 bg-[var(--daylight)] overflow-hidden border-b border-[var(--hairline)] relative group">
                      <img
                        src={course.thumbnail || course.coverImage}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : null}

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--paper-warm)] text-[var(--slate)] border border-[var(--hairline)]">
                        {course.category || 'General'}
                      </span>

                      {/* Inline Quick-Publish Toggle Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(course)}
                        disabled={isToggling}
                        className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full transition-all inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                          isPublished
                            ? 'bg-[var(--mint)] text-[var(--evergreen)] border border-[var(--evergreen)]/30 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300'
                            : 'bg-amber-100 text-amber-900 border border-amber-300 hover:bg-emerald-100 hover:text-emerald-900'
                        }`}
                        title={isPublished ? 'Click to Unpublish' : 'Click to Publish'}
                      >
                        {isToggling ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : isPublished ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        <span>{isPublished ? 'Published' : 'Draft'}</span>
                      </button>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-lg text-[var(--ink)] leading-snug">
                        {course.title}
                      </h3>
                      <p className="text-[11px] text-[var(--slate)] font-mono mt-0.5">/courses/{course.slug}</p>
                      <p className="text-xs text-[var(--slate)] line-clamp-2 mt-2 leading-relaxed">
                        {course.shortDescription}
                      </p>
                    </div>

                    {/* Course Metrics Pills */}
                    <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-[var(--hairline)] text-center text-[10px] font-mono">
                      <div className="p-1.5 bg-[var(--daylight)] rounded">
                        <span className="text-[var(--slate)] block">Phases</span>
                        <span className="font-bold text-[var(--ink)]">{totalPhasesCount}</span>
                      </div>
                      <div className="p-1.5 bg-[var(--daylight)] rounded">
                        <span className="text-[var(--slate)] block">Topics</span>
                        <span className="font-bold text-[var(--ink)]">{totalTopicsCount}</span>
                      </div>
                      <div className="p-1.5 bg-[var(--daylight)] rounded">
                        <span className="text-[var(--slate)] block">Subtopics</span>
                        <span className="font-bold text-[var(--ink)]">{totalSubtopicsCount}</span>
                      </div>
                      <div className="p-1.5 bg-[var(--daylight)] rounded">
                        <span className="text-[var(--slate)] block">Lessons</span>
                        <span className="font-bold text-[var(--ink)]">{totalLessonsCount}</span>
                      </div>
                    </div>

                    {/* Last Updated Timestamp */}
                    <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-[var(--slate)]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Updated: {new Date(course.updatedAt).toLocaleDateString()}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setInspectingCourse(course)}
                        className="text-[var(--evergreen)] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FolderTree className="w-3 h-3" />
                        <span>View Structure</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Bottom Actions */}
                <div className="p-4 pt-3 border-t border-[var(--hairline)] flex items-center justify-between text-xs bg-[var(--paper-warm)]/40">
                  <Link
                    href={`/courses/${course.slug}`}
                    target="_blank"
                    className="font-mono text-[11px] text-[var(--slate)] hover:text-[var(--evergreen)] inline-flex items-center gap-1"
                  >
                    <span>Preview</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDeletingId(course.id)}
                      className="p-1.5 text-[var(--danger)] hover:bg-rose-50 rounded transition-colors cursor-pointer"
                      title="Delete Course"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={`/admin/courses/edit/${course.id}`}
                      className="btn-evergreen px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Manage Course</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW STRUCTURE INSPECTOR MODAL */}
      {inspectingCourse && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--paper)] border-2 border-[var(--hairline)] rounded-panel max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-4 border-b border-[var(--hairline)] bg-[var(--paper-warm)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderTree className="w-5 h-5 text-[var(--evergreen)]" />
                <div>
                  <h3 className="font-display font-bold text-sm text-[var(--ink)]">
                    Curriculum Structure: {inspectingCourse.title}
                  </h3>
                  <span className="text-[10px] font-mono text-[var(--slate)]">
                    /courses/{inspectingCourse.slug}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingCourse(null)}
                className="p-1 rounded text-[var(--slate)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tree Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              {(!inspectingCourse.phases || inspectingCourse.phases.length === 0) ? (
                <div className="p-8 text-center text-xs text-[var(--slate)] font-mono">
                  No phases or curriculum configured yet.
                </div>
              ) : (
                inspectingCourse.phases.map((phase, pIdx) => (
                  <div key={phase.id || pIdx} className="p-3 bg-[var(--daylight)]/40 rounded-control border border-[var(--hairline)] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[var(--evergreen)]" />
                        <h4 className="font-display font-bold text-xs text-[var(--ink)]">
                          Phase {pIdx + 1}: {phase.title}
                        </h4>
                      </div>
                      {phase.assessmentConfig && phase.assessmentConfig !== '{}' && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-mono font-bold inline-flex items-center gap-0.5">
                          <Award className="w-3 h-3 text-amber-600" />
                          <span>Assessment</span>
                        </span>
                      )}
                    </div>

                    {/* Topics */}
                    <div className="pl-4 space-y-2 border-l border-[var(--hairline)] ml-2">
                      {phase.topics?.map((topic, tIdx) => (
                        <div key={topic.id || tIdx} className="p-2 bg-white rounded border border-[var(--hairline)] space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[11px] text-[var(--ink)]">
                              Topic {tIdx + 1}: {topic.title}
                            </span>
                            <span className="text-[10px] font-mono text-[var(--slate)]">
                              {topic.subtopics?.length || (topic.lessons?.length ? 1 : 0)} lessons
                            </span>
                          </div>

                          {/* Subtopics / Lessons */}
                          {topic.subtopics && topic.subtopics.length > 0 && (
                            <div className="pl-3 space-y-0.5 text-[10.5px] font-mono text-[var(--slate)] pt-1">
                              {topic.subtopics.map((st, stIdx) => {
                                const l = st.lessons?.[0];
                                return (
                                  <div key={st.id || stIdx} className="flex items-center justify-between">
                                    <span className="truncate">&bull; {st.title}</span>
                                    <div className="flex items-center gap-1 text-[9px]">
                                      {l?.videoUrl && <span title="Video">📹</span>}
                                      {l?.downloadUrl && <span title="Resource Attachment">📎</span>}
                                      <span>{l?.duration || '10m'}</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-3.5 border-t border-[var(--hairline)] bg-[var(--paper-warm)] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setInspectingCourse(null)}
                className="px-3 py-1.5 text-xs font-semibold rounded text-[var(--slate)] hover:bg-black/5 cursor-pointer"
              >
                Close
              </button>
              <Link
                href={`/admin/courses/edit/${inspectingCourse.id}`}
                className="btn-evergreen px-4 py-1.5 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Open in Course Builder</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 max-w-sm w-full space-y-4 shadow-card animate-in fade-in duration-200">
            <div className="flex items-center gap-3 text-[var(--danger)]">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <h4 className="font-display font-bold text-base text-[var(--ink)]">Delete Course?</h4>
            </div>
            <p className="text-xs text-[var(--slate)] leading-relaxed">
              Are you sure you want to permanently delete this course? All associated Phases, Topics, Subtopics, and Lesson contents will also be removed. Existing certificates and student records will remain preserved.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                disabled={isDeleting}
                className="px-3 py-1.5 text-xs font-semibold rounded-control text-[var(--slate)] hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-3 py-1.5 text-xs font-bold rounded-control bg-[var(--danger)] text-white hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isDeleting && <Loader2 className="w-3 h-3 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
