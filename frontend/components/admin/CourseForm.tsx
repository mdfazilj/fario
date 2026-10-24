'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  MoveUp,
  MoveDown,
  ExternalLink,
  Layers,
  BookOpen,
  Video,
  FileText,
  HelpCircle,
  Clock,
  Sparkles,
  Loader2,
  CheckCircle2,
  Edit,
  X,
  FileCode,
  Award,
  Sliders,
  Eye,
  Copy,
  Upload,
  Search,
  Check,
  AlertTriangle,
  FolderTree,
  Share2,
  FileDown,
} from 'lucide-react';
import TipTapEditor from '@/components/editor/TipTapEditor';
import MediaUploadModal, { SelectedMediaItem } from '@/components/admin/MediaUploadModal';

export interface QuizQuestionItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonResourceItem {
  id?: string;
  title: string;
  url: string;
  label?: string; // Reference, Documentation, Exercise, Download, Source Code
  description?: string;
}

export interface LessonData {
  id?: string;
  title: string;
  slug?: string;
  duration?: string;
  excerpt?: string;
  contentHtml: string;
  contentJson?: string;
  videoUrl?: string;
  videoTitle?: string;
  downloadUrl?: string;
  downloadLabel?: string;
  resources?: LessonResourceItem[];
  practiceQuestions?: QuizQuestionItem[] | string;
  status?: string;
  sortOrder?: number;
}

export interface SubtopicData {
  id?: string;
  title: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  status?: string;
  lessons: LessonData[];
}

export interface TopicData {
  id?: string;
  title: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  status?: string;
  hasDirectLesson?: boolean;
  subtopics: SubtopicData[];
  lessons?: LessonData[];
}

export interface PhaseData {
  id?: string;
  title: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  status?: string;
  assessmentConfig?: any;
  topics: TopicData[];
}

export interface CourseInitialData {
  id?: string;
  title: string;
  slug: string;
  thumbnail?: string;
  coverImage?: string;
  shortDescription: string;
  description?: string;
  category?: string;
  difficulty?: string;
  duration?: string;
  learningObjectives?: string[] | string;
  status: string;
  availabilityMode?: string;
  seoTitle?: string;
  seoDescription?: string;
  sortOrder?: number;
  finalAssessmentConfig?: any;
  certificateTemplateUrl?: string;
  certificateConfig?: any;
  phases?: PhaseData[];
  topics?: TopicData[];
}

interface CourseFormProps {
  initialData?: CourseInitialData;
  isEdit?: boolean;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

function getSafeVideoEmbedUrl(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();

  // YouTube
  const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  return trimmed;
}

// Tree selection type
export type SelectedNode =
  | { type: 'course' }
  | { type: 'phase'; phaseIdx: number }
  | { type: 'topic'; phaseIdx: number; topicIdx: number }
  | { type: 'subtopic'; phaseIdx: number; topicIdx: number; subtopicIdx: number }
  | { type: 'topic-direct-lesson'; phaseIdx: number; topicIdx: number };

export default function CourseForm({ initialData, isEdit = false }: CourseFormProps) {
  const router = useRouter();

  // Unsaved Changes Tracking
  const [isDirty, setIsDirty] = useState(false);

  // Basic Course State
  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [thumbnail, setThumbnail] = useState(initialData?.thumbnail || initialData?.coverImage || '');
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState(initialData?.category || 'Engineering');
  const [difficulty, setDifficulty] = useState(initialData?.difficulty || 'All Levels');
  const [duration, setDuration] = useState(initialData?.duration || 'Self-paced');
  const [status, setStatus] = useState(initialData?.status || 'draft');
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || '');

  // Learning Objectives
  const [learningObjectives, setLearningObjectives] = useState<string[]>(() => {
    if (!initialData?.learningObjectives) return [];
    if (Array.isArray(initialData.learningObjectives)) return initialData.learningObjectives;
    try {
      return JSON.parse(initialData.learningObjectives);
    } catch {
      return [];
    }
  });
  const [newObjective, setNewObjective] = useState('');

  // Course Tree State
  const [phases, setPhases] = useState<PhaseData[]>(() => {
    if (initialData?.phases && initialData.phases.length > 0) {
      return initialData.phases;
    }
    if (initialData?.topics && initialData.topics.length > 0) {
      return [
        {
          title: 'Phase 1 — Core Curriculum',
          slug: 'phase-1-core-curriculum',
          description: '',
          sortOrder: 1,
          status: 'published',
          topics: initialData.topics,
        },
      ];
    }
    return [
      {
        title: 'Phase 1 — Foundations',
        slug: 'phase-1-foundations',
        description: 'Core fundamental concepts and architecture setup.',
        sortOrder: 1,
        status: 'published',
        topics: [
          {
            title: 'Getting Started',
            slug: 'getting-started',
            description: 'Introduction and tooling setup.',
            sortOrder: 1,
            status: 'published',
            subtopics: [
              {
                title: 'Overview & Installation',
                slug: 'overview-and-installation',
                sortOrder: 1,
                status: 'published',
                lessons: [
                  {
                    title: 'Overview & Installation',
                    slug: 'overview-and-installation',
                    duration: '10 mins',
                    excerpt: 'Welcome to this module. Follow these initial setup steps.',
                    contentHtml: '<p>Welcome! In this lesson, we will cover the core architectural patterns and setup instructions.</p>',
                    status: 'published',
                    sortOrder: 1,
                  },
                ],
              },
            ],
          },
        ],
      },
    ];
  });

  // Final Assessment
  const [finalAssessment, setFinalAssessment] = useState<{
    title: string;
    instructions: string;
    passingScore: number;
    maxAttempts: number;
    questions: QuizQuestionItem[];
  }>(() => {
    const raw = initialData?.finalAssessmentConfig;
    const fallback = {
      title: 'Final Graded Assessment',
      instructions: 'Comprehensive course examination. Score 70% or higher to earn your verified certificate of completion.',
      passingScore: 70,
      maxAttempts: 3,
      questions: [
        {
          question: 'What architectural principle is fundamental to production-grade software and system craft?',
          options: [
            'Decoupled components with clear interface boundaries and automated tests',
            'Monolithic code without runtime error handling',
            'Skipping code reviews and typing',
            'Hardcoding all database credentials',
          ],
          correctIndex: 0,
          explanation: 'Modular design with clean contracts isolates failure domains and ensures long-term system maintainability.',
        },
      ],
    };
    if (!raw) return fallback;
    if (typeof raw === 'object') return { ...fallback, ...raw };
    try {
      return { ...fallback, ...JSON.parse(raw) };
    } catch {
      return fallback;
    }
  });

  // Certificate Designer
  const [certificateTemplateUrl, setCertificateTemplateUrl] = useState<string>(
    initialData?.certificateTemplateUrl || '/uploads/certificate-template.png'
  );
  const [certificateConfig, setCertificateConfig] = useState<any>(() => {
    const raw = initialData?.certificateConfig;
    const defaults = {
      nameX: 36,
      nameY: 46,
      nameFontSize: 30,
      nameFontColor: '#133E2F',
      nameFontFamily: 'serif',
      nameAlign: 'center',
      dateX: 19.7,
      dateY: 76.5,
      dateFontSize: 13,
      dateFontColor: '#1E3A2F',
      titleX: 36,
      titleY: 56.6,
      titleFontSize: 18,
      titleFontColor: '#163A2B',
      codeX: 49.1,
      codeY: 76.5,
      codeFontSize: 12,
      codeFontColor: '#1E3A2F',
    };
    if (!raw) return defaults;
    if (typeof raw === 'object') return { ...defaults, ...raw };
    try {
      return { ...defaults, ...JSON.parse(raw) };
    } catch {
      return defaults;
    }
  });

  // Currently Selected Node in Tree
  const [selectedNode, setSelectedNode] = useState<SelectedNode>({ type: 'course' });

  // Tree Expansion State
  const [expandedPhases, setExpandedPhases] = useState<Record<number, boolean>>({ 0: true });
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({ '0-0': true });
  const [treeSearch, setTreeSearch] = useState('');

  // Course Overview Sub-Tab
  const [courseTab, setCourseTab] = useState<'details' | 'objectives' | 'assessment' | 'certificate' | 'seo'>('details');

  // Media Upload Modal for Course Cover / Lesson
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [lessonResourceModalOpen, setLessonResourceModalOpen] = useState(false);

  // Lesson Preview Mode Toggle (Editing vs Student Reading Preview)
  const [lessonPreviewMode, setLessonPreviewMode] = useState(false);

  // Drag and Drop ordering state
  const [draggedNode, setDraggedNode] = useState<{
    type: 'phase' | 'topic' | 'subtopic';
    phaseIdx: number;
    topicIdx?: number;
    subtopicIdx?: number;
  } | null>(null);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Warn on navigation away when dirty
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
  };

  // Toggle Phase / Topic Expansion
  const togglePhaseExpand = (pIdx: number) => {
    setExpandedPhases((prev) => ({ ...prev, [pIdx]: !prev[pIdx] }));
  };

  const toggleTopicExpand = (pIdx: number, tIdx: number) => {
    const key = `${pIdx}-${tIdx}`;
    setExpandedTopics((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const expandAll = () => {
    const pExp: Record<number, boolean> = {};
    const tExp: Record<string, boolean> = {};
    phases.forEach((p, pIdx) => {
      pExp[pIdx] = true;
      p.topics.forEach((_, tIdx) => {
        tExp[`${pIdx}-${tIdx}`] = true;
      });
    });
    setExpandedPhases(pExp);
    setExpandedTopics(tExp);
  };

  const collapseAll = () => {
    setExpandedPhases({});
    setExpandedTopics({});
  };

  // =========================================================================
  // Tree Manipulation Functions
  // =========================================================================

  const addPhase = () => {
    markDirty();
    const pNum = phases.length + 1;
    const newPhase: PhaseData = {
      title: `Phase ${pNum} — New Phase`,
      slug: `phase-${pNum}-new-phase`,
      description: '',
      sortOrder: pNum,
      status: 'published',
      topics: [],
    };
    const updated = [...phases, newPhase];
    setPhases(updated);
    const newIdx = updated.length - 1;
    setExpandedPhases((prev) => ({ ...prev, [newIdx]: true }));
    setSelectedNode({ type: 'phase', phaseIdx: newIdx });
  };

  const updatePhase = (pIdx: number, updates: Partial<PhaseData>) => {
    markDirty();
    const updated = [...phases];
    updated[pIdx] = { ...updated[pIdx], ...updates };
    if (updates.title && !updates.slug && !updated[pIdx].slug) {
      updated[pIdx].slug = slugify(updates.title);
    }
    setPhases(updated);
  };

  const deletePhase = (pIdx: number) => {
    const pTitle = phases[pIdx].title || `Phase ${pIdx + 1}`;
    if (!window.confirm(`Are you sure you want to delete "${pTitle}" and all its topics?`)) return;
    markDirty();
    const updated = phases.filter((_, i) => i !== pIdx).map((p, idx) => ({ ...p, sortOrder: idx + 1 }));
    setPhases(updated);
    setSelectedNode({ type: 'course' });
  };

  const movePhase = (pIdx: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && pIdx === 0) || (direction === 'down' && pIdx === phases.length - 1)) return;
    markDirty();
    const targetIdx = direction === 'up' ? pIdx - 1 : pIdx + 1;
    const updated = [...phases];
    const [moved] = updated.splice(pIdx, 1);
    updated.splice(targetIdx, 0, moved);
    setPhases(updated.map((p, idx) => ({ ...p, sortOrder: idx + 1 })));
    if (selectedNode.type === 'phase' && selectedNode.phaseIdx === pIdx) {
      setSelectedNode({ type: 'phase', phaseIdx: targetIdx });
    }
  };

  const addTopic = (pIdx: number) => {
    markDirty();
    const currentTopics = phases[pIdx].topics || [];
    const tNum = currentTopics.length + 1;
    const newTopic: TopicData = {
      title: `Topic ${tNum}`,
      slug: `topic-${tNum}`,
      description: '',
      sortOrder: tNum,
      status: 'published',
      subtopics: [
        {
          title: `Lesson 1`,
          slug: `lesson-1`,
          sortOrder: 1,
          status: 'published',
          lessons: [
            {
              title: `Lesson 1`,
              slug: `lesson-1`,
              duration: '10 mins',
              excerpt: '',
              contentHtml: '<p>Write your lesson content here...</p>',
              status: 'published',
              sortOrder: 1,
            },
          ],
        },
      ],
    };
    const updated = [...phases];
    updated[pIdx].topics = [...currentTopics, newTopic];
    setPhases(updated);
    setExpandedPhases((prev) => ({ ...prev, [pIdx]: true }));
    const newTopicIdx = updated[pIdx].topics.length - 1;
    setExpandedTopics((prev) => ({ ...prev, [`${pIdx}-${newTopicIdx}`]: true }));
    setSelectedNode({ type: 'topic', phaseIdx: pIdx, topicIdx: newTopicIdx });
  };

  const duplicateTopic = (pIdx: number, tIdx: number) => {
    markDirty();
    const sourceTopic = phases[pIdx].topics[tIdx];
    const cloned: TopicData = JSON.parse(JSON.stringify(sourceTopic));
    cloned.title = `${cloned.title} (Copy)`;
    cloned.slug = `${cloned.slug}-copy-${Date.now().toString().slice(-4)}`;
    cloned.sortOrder = phases[pIdx].topics.length + 1;

    const updated = [...phases];
    updated[pIdx].topics.splice(tIdx + 1, 0, cloned);
    updated[pIdx].topics = updated[pIdx].topics.map((t, i) => ({ ...t, sortOrder: i + 1 }));
    setPhases(updated);
    setSelectedNode({ type: 'topic', phaseIdx: pIdx, topicIdx: tIdx + 1 });
  };

  const updateTopic = (pIdx: number, tIdx: number, updates: Partial<TopicData>) => {
    markDirty();
    const updated = [...phases];
    updated[pIdx].topics[tIdx] = { ...updated[pIdx].topics[tIdx], ...updates };
    if (updates.title && !updates.slug && !updated[pIdx].topics[tIdx].slug) {
      updated[pIdx].topics[tIdx].slug = slugify(updates.title);
    }
    setPhases(updated);
  };

  const deleteTopic = (pIdx: number, tIdx: number) => {
    const tTitle = phases[pIdx].topics[tIdx].title || `Topic ${tIdx + 1}`;
    if (!window.confirm(`Are you sure you want to delete "${tTitle}"?`)) return;
    markDirty();
    const updated = [...phases];
    updated[pIdx].topics = updated[pIdx].topics.filter((_, i) => i !== tIdx).map((t, idx) => ({ ...t, sortOrder: idx + 1 }));
    setPhases(updated);
    setSelectedNode({ type: 'phase', phaseIdx: pIdx });
  };

  const moveTopic = (pIdx: number, tIdx: number, direction: 'up' | 'down') => {
    const topics = [...phases[pIdx].topics];
    if ((direction === 'up' && tIdx === 0) || (direction === 'down' && tIdx === topics.length - 1)) return;
    markDirty();
    const targetIdx = direction === 'up' ? tIdx - 1 : tIdx + 1;
    const [moved] = topics.splice(tIdx, 1);
    topics.splice(targetIdx, 0, moved);
    const updated = [...phases];
    updated[pIdx].topics = topics.map((t, idx) => ({ ...t, sortOrder: idx + 1 }));
    setPhases(updated);
    if (selectedNode.type === 'topic' && selectedNode.phaseIdx === pIdx && selectedNode.topicIdx === tIdx) {
      setSelectedNode({ type: 'topic', phaseIdx: pIdx, topicIdx: targetIdx });
    }
  };

  const addSubtopic = (pIdx: number, tIdx: number) => {
    markDirty();
    const currentSubtopics = phases[pIdx].topics[tIdx].subtopics || [];
    const stNum = currentSubtopics.length + 1;
    const newSubtopic: SubtopicData = {
      title: `Lesson ${stNum}`,
      slug: `lesson-${stNum}`,
      description: '',
      sortOrder: stNum,
      status: 'published',
      lessons: [
        {
          title: `Lesson ${stNum}`,
          slug: `lesson-${stNum}`,
          duration: '10 mins',
          excerpt: '',
          contentHtml: '<p>Write comprehensive lesson material here...</p>',
          sortOrder: 1,
          status: 'published',
        },
      ],
    };
    const updated = [...phases];
    updated[pIdx].topics[tIdx].subtopics = [...currentSubtopics, newSubtopic];
    setPhases(updated);
    const newStIdx = updated[pIdx].topics[tIdx].subtopics.length - 1;
    setExpandedTopics((prev) => ({ ...prev, [`${pIdx}-${tIdx}`]: true }));
    setSelectedNode({ type: 'subtopic', phaseIdx: pIdx, topicIdx: tIdx, subtopicIdx: newStIdx });
  };

  const duplicateSubtopic = (pIdx: number, tIdx: number, stIdx: number) => {
    markDirty();
    const source = phases[pIdx].topics[tIdx].subtopics[stIdx];
    const cloned: SubtopicData = JSON.parse(JSON.stringify(source));
    cloned.title = `${cloned.title} (Copy)`;
    cloned.slug = `${cloned.slug}-copy-${Date.now().toString().slice(-4)}`;
    cloned.sortOrder = phases[pIdx].topics[tIdx].subtopics.length + 1;
    if (cloned.lessons && cloned.lessons[0]) {
      cloned.lessons[0].title = cloned.title;
      cloned.lessons[0].slug = cloned.slug;
    }

    const updated = [...phases];
    updated[pIdx].topics[tIdx].subtopics.splice(stIdx + 1, 0, cloned);
    updated[pIdx].topics[tIdx].subtopics = updated[pIdx].topics[tIdx].subtopics.map((st, i) => ({ ...st, sortOrder: i + 1 }));
    setPhases(updated);
    setSelectedNode({ type: 'subtopic', phaseIdx: pIdx, topicIdx: tIdx, subtopicIdx: stIdx + 1 });
  };

  const updateSubtopic = (pIdx: number, tIdx: number, stIdx: number, updates: Partial<SubtopicData>) => {
    markDirty();
    const updated = [...phases];
    updated[pIdx].topics[tIdx].subtopics[stIdx] = {
      ...updated[pIdx].topics[tIdx].subtopics[stIdx],
      ...updates,
    };
    if (updates.title && !updates.slug && !updated[pIdx].topics[tIdx].subtopics[stIdx].slug) {
      updated[pIdx].topics[tIdx].subtopics[stIdx].slug = slugify(updates.title);
    }
    setPhases(updated);
  };

  const updateSubtopicLesson = (pIdx: number, tIdx: number, stIdx: number, updates: Partial<LessonData>) => {
    markDirty();
    const updated = [...phases];
    const subtopic = updated[pIdx].topics[tIdx].subtopics[stIdx];
    const existingLesson = subtopic.lessons?.[0] || {
      title: subtopic.title,
      slug: subtopic.slug,
      duration: '10 mins',
      contentHtml: '',
      sortOrder: 1,
      status: 'published',
    };
    subtopic.lessons = [{ ...existingLesson, ...updates }];
    if (updates.title && updates.title !== subtopic.title) {
      subtopic.title = updates.title;
    }
    setPhases(updated);
  };

  const deleteSubtopic = (pIdx: number, tIdx: number, stIdx: number) => {
    const stTitle = phases[pIdx].topics[tIdx].subtopics[stIdx].title || `Subtopic ${stIdx + 1}`;
    if (!window.confirm(`Delete "${stTitle}"?`)) return;
    markDirty();
    const updated = [...phases];
    updated[pIdx].topics[tIdx].subtopics = updated[pIdx].topics[tIdx].subtopics
      .filter((_, i) => i !== stIdx)
      .map((st, idx) => ({ ...st, sortOrder: idx + 1 }));
    setPhases(updated);
    setSelectedNode({ type: 'topic', phaseIdx: pIdx, topicIdx: tIdx });
  };

  const moveSubtopic = (pIdx: number, tIdx: number, stIdx: number, direction: 'up' | 'down') => {
    const subtopics = [...phases[pIdx].topics[tIdx].subtopics];
    if ((direction === 'up' && stIdx === 0) || (direction === 'down' && stIdx === subtopics.length - 1)) return;
    markDirty();
    const targetIdx = direction === 'up' ? stIdx - 1 : stIdx + 1;
    const [moved] = subtopics.splice(stIdx, 1);
    subtopics.splice(targetIdx, 0, moved);
    const updated = [...phases];
    updated[pIdx].topics[tIdx].subtopics = subtopics.map((st, idx) => ({ ...st, sortOrder: idx + 1 }));
    setPhases(updated);
    if (
      selectedNode.type === 'subtopic' &&
      selectedNode.phaseIdx === pIdx &&
      selectedNode.topicIdx === tIdx &&
      selectedNode.subtopicIdx === stIdx
    ) {
      setSelectedNode({ type: 'subtopic', phaseIdx: pIdx, topicIdx: tIdx, subtopicIdx: targetIdx });
    }
  };

  // Direct Topic Lesson Updates
  const updateTopicDirectLesson = (pIdx: number, tIdx: number, updates: Partial<LessonData>) => {
    markDirty();
    const updated = [...phases];
    const topic = updated[pIdx].topics[tIdx];
    const existing = topic.lessons?.[0] || {
      title: topic.title,
      slug: topic.slug,
      duration: '15 mins',
      contentHtml: '',
      sortOrder: 1,
      status: 'published',
    };
    topic.lessons = [{ ...existing, ...updates }];
    setPhases(updated);
  };

  // Drag and Drop Ordering Handler
  const handleDragStart = (
    e: React.DragEvent,
    type: 'phase' | 'topic' | 'subtopic',
    phaseIdx: number,
    topicIdx?: number,
    subtopicIdx?: number
  ) => {
    e.stopPropagation();
    setDraggedNode({ type, phaseIdx, topicIdx, subtopicIdx });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (
    e: React.DragEvent,
    targetType: 'phase' | 'topic' | 'subtopic',
    targetPIdx: number,
    targetTIdx?: number,
    targetStIdx?: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedNode) return;

    if (draggedNode.type === 'phase' && targetType === 'phase' && draggedNode.phaseIdx !== targetPIdx) {
      markDirty();
      const updated = [...phases];
      const [moved] = updated.splice(draggedNode.phaseIdx, 1);
      updated.splice(targetPIdx, 0, moved);
      setPhases(updated.map((p, idx) => ({ ...p, sortOrder: idx + 1 })));
      setSelectedNode({ type: 'phase', phaseIdx: targetPIdx });
    } else if (
      draggedNode.type === 'topic' &&
      targetType === 'topic' &&
      draggedNode.phaseIdx === targetPIdx &&
      draggedNode.topicIdx !== undefined &&
      targetTIdx !== undefined &&
      draggedNode.topicIdx !== targetTIdx
    ) {
      markDirty();
      const updated = [...phases];
      const topics = [...updated[targetPIdx].topics];
      const [moved] = topics.splice(draggedNode.topicIdx, 1);
      topics.splice(targetTIdx, 0, moved);
      updated[targetPIdx].topics = topics.map((t, idx) => ({ ...t, sortOrder: idx + 1 }));
      setPhases(updated);
      setSelectedNode({ type: 'topic', phaseIdx: targetPIdx, topicIdx: targetTIdx });
    } else if (
      draggedNode.type === 'subtopic' &&
      targetType === 'subtopic' &&
      draggedNode.phaseIdx === targetPIdx &&
      draggedNode.topicIdx === targetTIdx &&
      draggedNode.subtopicIdx !== undefined &&
      targetStIdx !== undefined &&
      draggedNode.subtopicIdx !== targetStIdx
    ) {
      markDirty();
      const updated = [...phases];
      const subtopics = [...updated[targetPIdx].topics[targetTIdx].subtopics];
      const [moved] = subtopics.splice(draggedNode.subtopicIdx, 1);
      subtopics.splice(targetStIdx, 0, moved);
      updated[targetPIdx].topics[targetTIdx].subtopics = subtopics.map((st, idx) => ({ ...st, sortOrder: idx + 1 }));
      setPhases(updated);
      setSelectedNode({ type: 'subtopic', phaseIdx: targetPIdx, topicIdx: targetTIdx, subtopicIdx: targetStIdx });
    }

    setDraggedNode(null);
  };

  // Submit Handler
  const handleSubmit = async (e?: React.FormEvent, overrideStatus?: string) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const activeStatus = overrideStatus || status;

    if (!title.trim()) {
      setErrorMsg('Course title is required.');
      return;
    }
    if (!slug.trim()) {
      setErrorMsg('Course URL slug is required.');
      return;
    }

    // Validate phase and topic titles
    for (let pIdx = 0; pIdx < phases.length; pIdx++) {
      const p = phases[pIdx];
      if (!p.title.trim()) {
        setErrorMsg(`Phase #${pIdx + 1} requires a valid title.`);
        return;
      }
      for (let tIdx = 0; tIdx < p.topics.length; tIdx++) {
        const t = p.topics[tIdx];
        if (!t.title.trim()) {
          setErrorMsg(`Topic #${tIdx + 1} in "${p.title}" requires a valid title.`);
          return;
        }
      }
    }

    setSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        thumbnail,
        coverImage: thumbnail,
        shortDescription,
        description,
        category,
        difficulty,
        duration,
        learningObjectives,
        status: activeStatus,
        availabilityMode: 'live',
        seoTitle,
        seoDescription,
        finalAssessmentConfig: finalAssessment,
        certificateTemplateUrl,
        certificateConfig,
        phases: phases.map((p, pIdx) => ({
          title: p.title.trim(),
          slug: p.slug.trim() || slugify(p.title) || `phase-${pIdx + 1}`,
          description: p.description || '',
          assessmentConfig: p.assessmentConfig || {},
          sortOrder: pIdx + 1,
          status: p.status || 'published',
          topics: (p.topics || []).map((t, tIdx) => ({
            title: t.title.trim(),
            slug: t.slug.trim() || slugify(t.title) || `topic-${tIdx + 1}`,
            description: t.description || '',
            sortOrder: tIdx + 1,
            status: t.status || 'published',
            subtopics: (t.subtopics || []).map((st, stIdx) => ({
              title: st.title.trim(),
              slug: st.slug.trim() || slugify(st.title) || `subtopic-${stIdx + 1}`,
              description: st.description || '',
              sortOrder: stIdx + 1,
              status: st.status || 'published',
              lessons: (st.lessons || []).map((l, lIdx) => ({
                title: (l.title || st.title).trim(),
                slug: l.slug || st.slug || `lesson-${lIdx + 1}`,
                duration: l.duration || '10 mins',
                excerpt: l.excerpt || '',
                contentHtml: l.contentHtml || '',
                contentJson: l.contentJson || '{}',
                videoUrl: l.videoUrl || '',
                downloadUrl: l.downloadUrl || '',
                downloadLabel: l.downloadLabel || '',
                practiceQuestions: typeof l.practiceQuestions === 'string'
                  ? l.practiceQuestions
                  : JSON.stringify(l.practiceQuestions || []),
                sortOrder: lIdx + 1,
                status: l.status || 'published',
              })),
            })),
            lessons: (t.lessons || []).map((l, lIdx) => ({
              title: (l.title || t.title).trim(),
              slug: l.slug || t.slug || `lesson-${lIdx + 1}`,
              duration: l.duration || '15 mins',
              excerpt: l.excerpt || '',
              contentHtml: l.contentHtml || '',
              contentJson: l.contentJson || '{}',
              videoUrl: l.videoUrl || '',
              downloadUrl: l.downloadUrl || '',
              downloadLabel: l.downloadLabel || '',
              practiceQuestions: typeof l.practiceQuestions === 'string'
                ? l.practiceQuestions
                : JSON.stringify(l.practiceQuestions || []),
              sortOrder: lIdx + 1,
              status: l.status || 'published',
            })),
          })),
        })),
      };

      const url = isEdit ? `/api/admin/courses/${initialData?.id}` : '/api/admin/courses';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to save course');
      }

      setIsDirty(false);
      setSuccessMsg(
        activeStatus === 'published'
          ? 'Course published and live on the student portal!'
          : 'Course draft saved successfully!'
      );

      setTimeout(() => {
        router.push('/admin/courses');
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong while saving course.');
    } finally {
      setSubmitting(false);
    }
  };

  // Compute total phases, topics, lessons
  const totalPhases = phases.length;
  const totalTopics = phases.reduce((acc, p) => acc + (p.topics?.length || 0), 0);
  const totalLessons = phases.reduce(
    (acc, p) =>
      acc +
      (p.topics || []).reduce(
        (tAcc, t) =>
          tAcc +
          (t.subtopics?.length > 0
            ? t.subtopics.reduce((stAcc, st) => stAcc + (st.lessons?.length || 1), 0)
            : t.lessons?.length || 1),
        0
      ),
    0
  );

  return (
    <div className="space-y-4 max-w-full pb-16">
      {/* TOP HEADER & ACTION CONTROLS */}
      <div className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-xs flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/courses"
            className="p-1.5 rounded-control text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--daylight)] transition-colors"
            title="Back to Course List"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--evergreen)] px-1.5 py-0.5 rounded bg-[var(--mint)]">
                Course CMS
              </span>
              {isDirty && (
                <span className="text-[10px] font-mono font-bold text-amber-600 animate-pulse">
                  ● Unsaved changes
                </span>
              )}
            </div>
            <h1 className="font-display font-bold text-xl text-[var(--ink)] truncate max-w-md sm:max-w-xl">
              {title || (isEdit ? initialData?.title : 'New Course')}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isEdit && slug && (
            <Link
              href={`/courses/${slug}`}
              target="_blank"
              className="px-3 py-1.5 text-xs font-mono font-bold text-[var(--slate)] hover:text-[var(--evergreen)] border border-[var(--hairline)] rounded-control bg-[var(--paper)] hover:bg-[var(--daylight)] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Live Preview</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => handleSubmit(undefined, 'draft')}
            disabled={submitting}
            className="px-3.5 py-1.5 text-xs font-bold rounded-control border border-[var(--hairline)] bg-[var(--paper)] hover:bg-[var(--daylight)] text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={() => handleSubmit(undefined, 'published')}
            disabled={submitting}
            className="btn-evergreen px-4 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span>Publish Course</span>
          </button>
        </div>
      </div>

      {/* FEEDBACK BANNERS */}
      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-control flex items-center justify-between gap-2 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg('')} className="text-rose-500 hover:text-rose-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-[var(--mint)] border border-[var(--evergreen)]/20 text-[var(--evergreen)] text-xs font-bold rounded-control flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[var(--evergreen)]" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TWO-PANEL SPLIT VIEW: LEFT CURRICULUM TREE, RIGHT WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-5 items-start w-full">
        {/* =================================================================== */}
        {/* LEFT PANEL: EXPANDABLE VISUAL CURRICULUM TREE (~320px)              */}
        {/* =================================================================== */}
        <aside className="w-full lg:w-80 shrink-0 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel overflow-hidden shadow-xs flex flex-col lg:sticky lg:top-36 lg:max-h-[calc(100vh-10rem)]">
          {/* Tree Header */}
          <div className="p-3.5 border-b border-[var(--hairline)] bg-[var(--paper-warm)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-[var(--evergreen)]" />
              <span className="font-display font-bold text-xs text-[var(--ink)]">Curriculum Hierarchy</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-mono">
              <button
                type="button"
                onClick={expandAll}
                className="text-[var(--slate)] hover:text-[var(--ink)] px-1 cursor-pointer"
                title="Expand All"
              >
                Expand
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={collapseAll}
                className="text-[var(--slate)] hover:text-[var(--ink)] px-1 cursor-pointer"
                title="Collapse All"
              >
                Collapse
              </button>
            </div>
          </div>

          {/* Tree Search & Quick Add */}
          <div className="p-2 border-b border-[var(--hairline)] bg-[var(--daylight)] flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-[var(--slate)]" />
              <input
                type="text"
                value={treeSearch}
                onChange={(e) => setTreeSearch(e.target.value)}
                placeholder="Filter curriculum..."
                className="w-full pl-7 pr-2 py-1 text-[11px] bg-white border border-[var(--hairline)] rounded outline-none"
              />
            </div>
            <button
              type="button"
              onClick={addPhase}
              className="btn-evergreen px-2 py-1 text-[10px] font-bold rounded flex items-center gap-1 shrink-0 cursor-pointer"
              title="Add New Phase"
            >
              <Plus className="w-3 h-3" />
              <span>Phase</span>
            </button>
          </div>

          {/* Tree Scrollable Node Tree */}
          <div className="p-2 overflow-y-auto space-y-1.5 flex-1 custom-scrollbar text-xs">
            {/* ROOT NODE: COURSE METADATA & CERTIFICATES */}
            <div
              onClick={() => setSelectedNode({ type: 'course' })}
              className={`p-2.5 rounded-control cursor-pointer border flex items-center justify-between transition-colors ${
                selectedNode.type === 'course'
                  ? 'bg-[var(--mint)]/60 border-[var(--evergreen)] text-[var(--ink)] font-bold'
                  : 'bg-[var(--paper)] border-[var(--hairline)] hover:bg-[var(--daylight)] text-[var(--ink)]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <GraduationCap className="w-4 h-4 text-[var(--evergreen)] shrink-0" />
                <span className="truncate">{title || 'Course Overview & Settings'}</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--paper-warm)] text-[var(--slate)]">
                {totalPhases}P &middot; {totalLessons}L
              </span>
            </div>

            {/* PHASES LIST */}
            {phases.map((phase, pIdx) => {
              const isPhaseExpanded = expandedPhases[pIdx] !== false;
              const isPhaseSelected = selectedNode.type === 'phase' && selectedNode.phaseIdx === pIdx;
              const hasTest =
                !!phase.assessmentConfig &&
                (typeof phase.assessmentConfig === 'object'
                  ? phase.assessmentConfig.questions?.length > 0
                  : phase.assessmentConfig !== '{}');

              // Filter check
              const matchesSearch =
                !treeSearch ||
                phase.title.toLowerCase().includes(treeSearch.toLowerCase()) ||
                phase.topics.some(
                  (t) =>
                    t.title.toLowerCase().includes(treeSearch.toLowerCase()) ||
                    t.subtopics?.some((st) => st.title.toLowerCase().includes(treeSearch.toLowerCase()))
                );

              if (!matchesSearch) return null;

              return (
                <div
                  key={phase.id || pIdx}
                  draggable
                  onDragStart={(e) => handleDragStart(e, 'phase', pIdx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, 'phase', pIdx)}
                  className="rounded-control border border-[var(--hairline)] overflow-hidden bg-[var(--paper)]"
                >
                  {/* Phase Row */}
                  <div
                    className={`p-2 flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                      isPhaseSelected
                        ? 'bg-[var(--mint)]/50 text-[var(--evergreen)] font-bold'
                        : 'hover:bg-[var(--daylight)] text-[var(--ink)]'
                    }`}
                  >
                    <div
                      className="flex items-center gap-1.5 flex-1 min-w-0"
                      onClick={() => setSelectedNode({ type: 'phase', phaseIdx: pIdx })}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePhaseExpand(pIdx);
                        }}
                        className="p-0.5 text-[var(--slate)] hover:text-[var(--ink)]"
                      >
                        {isPhaseExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <Layers className="w-3.5 h-3.5 text-[var(--evergreen)] shrink-0" />
                      <span className="truncate font-semibold text-[11px]">
                        {phase.title || `Phase ${pIdx + 1}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-0.5 text-[var(--slate)] shrink-0">
                      {hasTest && (
                        <span title="Phase Assessment Configured" className="text-amber-500 mr-1">
                          <Award className="w-3 h-3" />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          movePhase(pIdx, 'up');
                        }}
                        disabled={pIdx === 0}
                        className="p-0.5 hover:text-[var(--ink)] disabled:opacity-20 cursor-pointer"
                        title="Move Phase Up"
                      >
                        <MoveUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          movePhase(pIdx, 'down');
                        }}
                        disabled={pIdx === phases.length - 1}
                        className="p-0.5 hover:text-[var(--ink)] disabled:opacity-20 cursor-pointer"
                        title="Move Phase Down"
                      >
                        <MoveDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addTopic(pIdx);
                        }}
                        className="p-0.5 hover:text-[var(--evergreen)] cursor-pointer"
                        title="Add Topic under Phase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* TOPICS ACCORDION */}
                  {isPhaseExpanded && (
                    <div className="pl-4 pr-1.5 pb-1.5 space-y-1 border-t border-[var(--hairline)]/50 bg-[var(--daylight)]/30">
                      {phase.topics.map((topic, tIdx) => {
                        const topicKey = `${pIdx}-${tIdx}`;
                        const isTopicExpanded = expandedTopics[topicKey] !== false;
                        const isTopicSelected =
                          selectedNode.type === 'topic' &&
                          selectedNode.phaseIdx === pIdx &&
                          selectedNode.topicIdx === tIdx;
                        const hasSubtopics = topic.subtopics && topic.subtopics.length > 0;

                        return (
                          <div
                            key={topic.id || tIdx}
                            draggable
                            onDragStart={(e) => handleDragStart(e, 'topic', pIdx, tIdx)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => handleDrop(e, 'topic', pIdx, tIdx)}
                            className="rounded border border-[var(--hairline)] overflow-hidden bg-[var(--paper)] mt-1"
                          >
                            {/* Topic Row */}
                            <div
                              className={`p-1.5 flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                                isTopicSelected
                                  ? 'bg-[var(--mint)]/40 text-[var(--evergreen)] font-bold'
                                  : 'hover:bg-[var(--daylight)] text-[var(--ink)]'
                              }`}
                            >
                              <div
                                className="flex items-center gap-1.5 flex-1 min-w-0"
                                onClick={() => setSelectedNode({ type: 'topic', phaseIdx: pIdx, topicIdx: tIdx })}
                              >
                                {hasSubtopics ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleTopicExpand(pIdx, tIdx);
                                    }}
                                    className="p-0.5 text-[var(--slate)] hover:text-[var(--ink)]"
                                  >
                                    {isTopicExpanded ? (
                                      <ChevronDown className="w-3 h-3" />
                                    ) : (
                                      <ChevronRight className="w-3 h-3" />
                                    )}
                                  </button>
                                ) : (
                                  <span className="w-3 h-3 text-[var(--slate)] font-mono text-[9px] text-center">
                                    &bull;
                                  </span>
                                )}
                                <BookOpen className="w-3 h-3 text-[var(--slate)] shrink-0" />
                                <span className="truncate text-[11px]">{topic.title || `Topic ${tIdx + 1}`}</span>
                              </div>

                              <div className="flex items-center gap-0.5 text-[var(--slate)] shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveTopic(pIdx, tIdx, 'up');
                                  }}
                                  disabled={tIdx === 0}
                                  className="p-0.5 hover:text-[var(--ink)] disabled:opacity-20 cursor-pointer"
                                  title="Move Topic Up"
                                >
                                  <MoveUp className="w-2.5 h-2.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveTopic(pIdx, tIdx, 'down');
                                  }}
                                  disabled={tIdx === phase.topics.length - 1}
                                  className="p-0.5 hover:text-[var(--ink)] disabled:opacity-20 cursor-pointer"
                                  title="Move Topic Down"
                                >
                                  <MoveDown className="w-2.5 h-2.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    addSubtopic(pIdx, tIdx);
                                  }}
                                  className="p-0.5 hover:text-[var(--evergreen)] cursor-pointer"
                                  title="Add Lesson / Subtopic"
                                >
                                  <Plus className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            </div>

                            {/* SUBTOPICS / LESSONS LIST */}
                            {hasSubtopics && isTopicExpanded && (
                              <div className="pl-4 pr-1 pb-1 space-y-0.5 bg-[var(--daylight)]/20 border-t border-[var(--hairline)]/40">
                                {topic.subtopics.map((subtopic, stIdx) => {
                                  const isStSelected =
                                    selectedNode.type === 'subtopic' &&
                                    selectedNode.phaseIdx === pIdx &&
                                    selectedNode.topicIdx === tIdx &&
                                    selectedNode.subtopicIdx === stIdx;
                                  const lesson = subtopic.lessons?.[0];
                                  const hasVideo = !!lesson?.videoUrl;
                                  const hasAttachment = !!lesson?.downloadUrl;

                                  return (
                                    <div
                                      key={subtopic.id || stIdx}
                                      draggable
                                      onDragStart={(e) => handleDragStart(e, 'subtopic', pIdx, tIdx, stIdx)}
                                      onDragOver={(e) => e.preventDefault()}
                                      onDrop={(e) => handleDrop(e, 'subtopic', pIdx, tIdx, stIdx)}
                                      onClick={() =>
                                        setSelectedNode({
                                          type: 'subtopic',
                                          phaseIdx: pIdx,
                                          topicIdx: tIdx,
                                          subtopicIdx: stIdx,
                                        })
                                      }
                                      className={`p-1.5 rounded cursor-pointer flex items-center justify-between gap-1 text-[10.5px] transition-colors ${
                                        isStSelected
                                          ? 'bg-[var(--evergreen)] text-white font-bold'
                                          : 'hover:bg-white text-[var(--ink)]'
                                      }`}
                                    >
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        <FileCode className="w-3 h-3 shrink-0 opacity-70" />
                                        <span className="truncate">{subtopic.title || `Lesson ${stIdx + 1}`}</span>
                                      </div>
                                      <div className="flex items-center gap-1 shrink-0 opacity-80 text-[9px] font-mono">
                                        {hasVideo && <span>📹</span>}
                                        {hasAttachment && <span>📎</span>}
                                        <span>{lesson?.duration || '10m'}</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Tree Footer Status */}
          <div className="p-2.5 border-t border-[var(--hairline)] bg-[var(--paper-warm)] flex items-center justify-between text-[11px] font-mono">
            <span className="text-[var(--slate)]">
              Status:{' '}
              <strong className={status === 'published' ? 'text-[var(--evergreen)]' : 'text-amber-600'}>
                {status.toUpperCase()}
              </strong>
            </span>
            <button
              type="button"
              onClick={addPhase}
              className="text-[var(--evergreen)] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Phase</span>
            </button>
          </div>
        </aside>

        {/* =================================================================== */}
        {/* RIGHT PANEL: DYNAMIC EDITING WORKSPACE                              */}
        {/* =================================================================== */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* 1. COURSE ROOT NODE WORKSPACE */}
          {selectedNode.type === 'course' && (
            <div className="card-tactile bg-[var(--paper)] p-6 space-y-6 shadow-xs border border-[var(--hairline)]">
              {/* Header & Sub-tab switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--evergreen)]">
                    Curriculum Root
                  </span>
                  <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                    Course Information &amp; Settings
                  </h2>
                </div>
                <div className="flex items-center gap-1 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setCourseTab('details')}
                    className={`px-3 py-1.5 rounded-control font-bold cursor-pointer transition-colors ${
                      courseTab === 'details'
                        ? 'bg-[var(--ink)] text-white'
                        : 'text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--daylight)]'
                    }`}
                  >
                    1. Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseTab('objectives')}
                    className={`px-3 py-1.5 rounded-control font-bold cursor-pointer transition-colors ${
                      courseTab === 'objectives'
                        ? 'bg-[var(--ink)] text-white'
                        : 'text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--daylight)]'
                    }`}
                  >
                    2. Objectives
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseTab('assessment')}
                    className={`px-3 py-1.5 rounded-control font-bold cursor-pointer transition-colors ${
                      courseTab === 'assessment'
                        ? 'bg-[var(--ink)] text-white'
                        : 'text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--daylight)]'
                    }`}
                  >
                    3. Final Exam
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseTab('certificate')}
                    className={`px-3 py-1.5 rounded-control font-bold cursor-pointer transition-colors ${
                      courseTab === 'certificate'
                        ? 'bg-[var(--ink)] text-white'
                        : 'text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--daylight)]'
                    }`}
                  >
                    4. Certificate
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseTab('seo')}
                    className={`px-3 py-1.5 rounded-control font-bold cursor-pointer transition-colors ${
                      courseTab === 'seo'
                        ? 'bg-[var(--ink)] text-white'
                        : 'text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--daylight)]'
                    }`}
                  >
                    5. SEO
                  </button>
                </div>
              </div>

              {/* SUBTAB: COURSE DETAILS */}
              {courseTab === 'details' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                        Course Title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => {
                          markDirty();
                          setTitle(e.target.value);
                          if (!isEdit && !slug) setSlug(slugify(e.target.value));
                        }}
                        placeholder="e.g. Applied AI Engineering & Systems"
                        className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-semibold outline-none focus:border-[var(--evergreen)]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                        URL Slug <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => {
                          markDirty();
                          setSlug(e.target.value);
                        }}
                        placeholder="e.g. applied-ai-engineering"
                        className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono outline-none focus:border-[var(--evergreen)]"
                      />
                    </div>
                  </div>

                  {/* Thumbnail / Cover Image with Media Upload Modal */}
                  <div className="space-y-2 p-4 bg-[var(--daylight)]/40 rounded-panel border border-[var(--hairline)]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                        Course Cover Banner &amp; Thumbnail
                      </label>
                      <button
                        type="button"
                        onClick={() => setCoverModalOpen(true)}
                        className="btn-evergreen px-3 py-1 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Upload or Choose Image</span>
                      </button>
                    </div>

                    {thumbnail ? (
                      <div className="relative w-full h-44 rounded-control overflow-hidden border border-[var(--hairline)] bg-[var(--daylight)]">
                        <img src={thumbnail} alt={title} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            markDirty();
                            setThumbnail('');
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
                          title="Remove image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => setCoverModalOpen(true)}
                        className="w-full h-28 border-2 border-dashed border-[var(--hairline)] rounded-control flex flex-col items-center justify-center text-xs text-[var(--slate)] cursor-pointer hover:border-[var(--evergreen)] transition-colors"
                      >
                        <Upload className="w-5 h-5 mb-1" />
                        <span>No cover image selected. Click to upload or select from media library.</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                      Short Subheading / Overview Description
                    </label>
                    <textarea
                      rows={2}
                      value={shortDescription}
                      onChange={(e) => {
                        markDirty();
                        setShortDescription(e.target.value);
                      }}
                      placeholder="Concise overview description rendered on course card and header..."
                      className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control outline-none focus:border-[var(--evergreen)] leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-[var(--ink)] block">Category</label>
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => {
                          markDirty();
                          setCategory(e.target.value);
                        }}
                        placeholder="e.g. Engineering, AI & ML"
                        className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control text-xs outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-[var(--ink)] block">Difficulty</label>
                      <select
                        value={difficulty}
                        onChange={(e) => {
                          markDirty();
                          setDifficulty(e.target.value);
                        }}
                        className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control text-xs outline-none cursor-pointer"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="All Levels">All Levels</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                        Estimated Duration
                      </label>
                      <input
                        type="text"
                        value={duration}
                        onChange={(e) => {
                          markDirty();
                          setDuration(e.target.value);
                        }}
                        placeholder="e.g. 6 Weeks, Self-paced"
                        className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control text-xs outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB: LEARNING OBJECTIVES */}
              {courseTab === 'objectives' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
                    <h3 className="font-display font-bold text-sm text-[var(--ink)]">
                      Course Learning Outcomes &amp; Takeaways
                    </h3>
                    <span className="text-xs font-mono text-[var(--slate)]">
                      {learningObjectives.length} outcomes configured
                    </span>
                  </div>

                  <div className="space-y-2">
                    {learningObjectives.map((obj, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-[var(--daylight)] rounded-control border border-[var(--hairline)] flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="flex-1 text-[var(--ink)] leading-relaxed">{obj}</span>
                        <button
                          type="button"
                          onClick={() => {
                            markDirty();
                            setLearningObjectives(learningObjectives.filter((_, i) => i !== idx));
                          }}
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={newObjective}
                      onChange={(e) => setNewObjective(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (newObjective.trim()) {
                            markDirty();
                            setLearningObjectives([...learningObjectives, newObjective.trim()]);
                            setNewObjective('');
                          }
                        }
                      }}
                      placeholder="Add another key outcome (e.g. Build production neural networks)..."
                      className="flex-1 p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control outline-none focus:border-[var(--evergreen)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newObjective.trim()) {
                          markDirty();
                          setLearningObjectives([...learningObjectives, newObjective.trim()]);
                          setNewObjective('');
                        }
                      }}
                      className="btn-evergreen px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              )}

              {/* SUBTAB: FINAL ASSESSMENT */}
              {courseTab === 'assessment' && (
                <div className="space-y-4">
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-control text-amber-900 text-xs">
                    Students must pass all Phase Assessments before taking this comprehensive Final Graded Assessment. Passing triggers automatic verified certificate issuance.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-mono font-bold text-[var(--ink)] block">Exam Title</label>
                      <input
                        type="text"
                        value={finalAssessment.title}
                        onChange={(e) => {
                          markDirty();
                          setFinalAssessment({ ...finalAssessment, title: e.target.value });
                        }}
                        className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-mono font-bold text-[var(--ink)] block">
                        Passing Score Percentage (%)
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={100}
                        value={finalAssessment.passingScore}
                        onChange={(e) => {
                          markDirty();
                          setFinalAssessment({
                            ...finalAssessment,
                            passingScore: parseInt(e.target.value) || 70,
                          });
                        }}
                        className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-mono font-bold text-[var(--ink)] block">Max Allowed Attempts</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={finalAssessment.maxAttempts}
                        onChange={(e) => {
                          markDirty();
                          setFinalAssessment({
                            ...finalAssessment,
                            maxAttempts: parseInt(e.target.value) || 3,
                          });
                        }}
                        className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                      />
                    </div>
                  </div>

                  {/* Questions List */}
                  <div className="space-y-3 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs uppercase text-[var(--ink)]">
                        Questions ({finalAssessment.questions.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          markDirty();
                          setFinalAssessment({
                            ...finalAssessment,
                            questions: [
                              ...finalAssessment.questions,
                              {
                                question: 'What is the standard practice for production resilience?',
                                options: ['Automated tests and redundancy', 'Manual hotfixes', 'Single point of failure', 'No logs'],
                                correctIndex: 0,
                                explanation: 'Decoupled systems with automated tests ensure reliability.',
                              },
                            ],
                          });
                        }}
                        className="btn-evergreen px-3 py-1 text-xs font-bold cursor-pointer"
                      >
                        + Add Question
                      </button>
                    </div>

                    {finalAssessment.questions.map((q, qIdx) => (
                      <div
                        key={qIdx}
                        className="p-3 bg-[var(--daylight)]/40 rounded-control border border-[var(--hairline)] space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-[10px] text-[var(--slate)]">
                            Question {qIdx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              markDirty();
                              const qs = [...finalAssessment.questions];
                              qs.splice(qIdx, 1);
                              setFinalAssessment({ ...finalAssessment, questions: qs });
                            }}
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={q.question}
                          onChange={(e) => {
                            markDirty();
                            const qs = [...finalAssessment.questions];
                            qs[qIdx].question = e.target.value;
                            setFinalAssessment({ ...finalAssessment, questions: qs });
                          }}
                          className="w-full p-2 bg-white border border-[var(--hairline)] rounded outline-none"
                        />
                        <div className="space-y-1">
                          {q.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`final_q_${qIdx}`}
                                checked={q.correctIndex === optIdx}
                                onChange={() => {
                                  markDirty();
                                  const qs = [...finalAssessment.questions];
                                  qs[qIdx].correctIndex = optIdx;
                                  setFinalAssessment({ ...finalAssessment, questions: qs });
                                }}
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  markDirty();
                                  const qs = [...finalAssessment.questions];
                                  qs[qIdx].options[optIdx] = e.target.value;
                                  setFinalAssessment({ ...finalAssessment, questions: qs });
                                }}
                                className="flex-1 p-1.5 bg-white border border-[var(--hairline)] rounded text-xs outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBTAB: CERTIFICATE DESIGNER */}
              {courseTab === 'certificate' && (
                <div className="space-y-6">
                  <div className="p-4 bg-[var(--mint)] border border-[var(--evergreen)]/20 rounded-control text-[var(--evergreen)] text-xs font-medium space-y-1">
                    <p className="font-bold font-display text-sm">
                      Official Course Certificate Designer
                    </p>
                    <p>
                      Configure visual certificate issuance. Coordinates define the positions, sizes, and colors of the 4 dynamic fields on the approved FAIRO certificate template.
                    </p>
                  </div>

                  {/* Template Selection Controls */}
                  <div className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-control space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                        Certificate Template Image
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          markDirty();
                          setCertificateTemplateUrl('/uploads/certificate-template.png');
                        }}
                        className="text-xs font-mono font-bold text-[var(--evergreen)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        Reset to Approved FAIRO Template
                      </button>
                    </div>

                    <input
                      type="text"
                      value={certificateTemplateUrl}
                      onChange={(e) => {
                        markDirty();
                        setCertificateTemplateUrl(e.target.value);
                      }}
                      placeholder="/uploads/certificate-template.png"
                      className="w-full p-2.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono text-xs"
                    />
                  </div>

                  {/* Dynamic Fields Position & Style Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* 1. Student Name Configuration */}
                    <div className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-control space-y-3">
                      <h4 className="font-mono font-bold text-[var(--ink)] uppercase text-[11px] tracking-wider border-b border-[var(--hairline)] pb-1.5 flex items-center justify-between">
                        <span>1. Student Name Field</span>
                        <span className="text-[10px] text-[var(--slate)] font-normal">Line 1 (X: 36%)</span>
                      </h4>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Top Y (%)</label>
                          <input
                            type="number"
                            value={certificateConfig.nameY ?? 46}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                nameY: parseFloat(e.target.value) || 46,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Font Size (px)</label>
                          <input
                            type="number"
                            value={certificateConfig.nameFontSize ?? 30}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                nameFontSize: parseInt(e.target.value) || 30,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Color</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="color"
                              value={certificateConfig.nameFontColor || '#133E2F'}
                              onChange={(e) => {
                                markDirty();
                                setCertificateConfig({
                                  ...certificateConfig,
                                  nameFontColor: e.target.value,
                                });
                              }}
                              className="w-7 h-7 p-0.5 rounded border border-[var(--hairline)] cursor-pointer"
                            />
                            <input
                              type="text"
                              value={certificateConfig.nameFontColor || '#133E2F'}
                              onChange={(e) => {
                                markDirty();
                                setCertificateConfig({
                                  ...certificateConfig,
                                  nameFontColor: e.target.value,
                                });
                              }}
                              className="w-full p-1 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono text-[10px]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 2. Course Title Configuration */}
                    <div className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-control space-y-3">
                      <h4 className="font-mono font-bold text-[var(--ink)] uppercase text-[11px] tracking-wider border-b border-[var(--hairline)] pb-1.5 flex items-center justify-between">
                        <span>2. Course Title Field</span>
                        <span className="text-[10px] text-[var(--slate)] font-normal">Line 2 (X: 36%)</span>
                      </h4>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Top Y (%)</label>
                          <input
                            type="number"
                            value={certificateConfig.titleY ?? 56.6}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                titleY: parseFloat(e.target.value) || 56.6,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Font Size (px)</label>
                          <input
                            type="number"
                            value={certificateConfig.titleFontSize ?? 18}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                titleFontSize: parseInt(e.target.value) || 18,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Color</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="color"
                              value={certificateConfig.titleFontColor || '#163A2B'}
                              onChange={(e) => {
                                markDirty();
                                setCertificateConfig({
                                  ...certificateConfig,
                                  titleFontColor: e.target.value,
                                });
                              }}
                              className="w-7 h-7 p-0.5 rounded border border-[var(--hairline)] cursor-pointer"
                            />
                            <input
                              type="text"
                              value={certificateConfig.titleFontColor || '#163A2B'}
                              onChange={(e) => {
                                markDirty();
                                setCertificateConfig({
                                  ...certificateConfig,
                                  titleFontColor: e.target.value,
                                });
                              }}
                              className="w-full p-1 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono text-[10px]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 3. Completion Date Configuration */}
                    <div className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-control space-y-3">
                      <h4 className="font-mono font-bold text-[var(--ink)] uppercase text-[11px] tracking-wider border-b border-[var(--hairline)] pb-1.5 flex items-center justify-between">
                        <span>3. Completion Date Field</span>
                        <span className="text-[10px] text-[var(--slate)] font-normal">Line 3 (X: 19.7%)</span>
                      </h4>
                      <div className="grid grid-cols-4 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Left X (%)</label>
                          <input
                            type="number"
                            value={certificateConfig.dateX ?? 19.7}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                dateX: parseFloat(e.target.value) || 19.7,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Top Y (%)</label>
                          <input
                            type="number"
                            value={certificateConfig.dateY ?? 76.5}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                dateY: parseFloat(e.target.value) || 76.5,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Font Size</label>
                          <input
                            type="number"
                            value={certificateConfig.dateFontSize ?? 13}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                dateFontSize: parseInt(e.target.value) || 13,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Color</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="color"
                              value={certificateConfig.dateFontColor || '#1E3A2F'}
                              onChange={(e) => {
                                markDirty();
                                setCertificateConfig({
                                  ...certificateConfig,
                                  dateFontColor: e.target.value,
                                });
                              }}
                              className="w-7 h-7 p-0.5 rounded border border-[var(--hairline)] cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 4. Certificate ID Configuration */}
                    <div className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-control space-y-3">
                      <h4 className="font-mono font-bold text-[var(--ink)] uppercase text-[11px] tracking-wider border-b border-[var(--hairline)] pb-1.5 flex items-center justify-between">
                        <span>4. Certificate ID Field</span>
                        <span className="text-[10px] text-[var(--slate)] font-normal">Line 4 (X: 49.1%)</span>
                      </h4>
                      <div className="grid grid-cols-4 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Left X (%)</label>
                          <input
                            type="number"
                            value={certificateConfig.codeX ?? 49.1}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                codeX: parseFloat(e.target.value) || 49.1,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Top Y (%)</label>
                          <input
                            type="number"
                            value={certificateConfig.codeY ?? 76.5}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                codeY: parseFloat(e.target.value) || 76.5,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Font Size</label>
                          <input
                            type="number"
                            value={certificateConfig.codeFontSize ?? 12}
                            onChange={(e) => {
                              markDirty();
                              setCertificateConfig({
                                ...certificateConfig,
                                codeFontSize: parseInt(e.target.value) || 12,
                              });
                            }}
                            className="w-full p-1.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-[var(--slate)] block">Color</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="color"
                              value={certificateConfig.codeFontColor || '#1E3A2F'}
                              onChange={(e) => {
                                markDirty();
                                setCertificateConfig({
                                  ...certificateConfig,
                                  codeFontColor: e.target.value,
                                });
                              }}
                              className="w-7 h-7 p-0.5 rounded border border-[var(--hairline)] cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Real-time Interactive Certificate Preview */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[var(--ink)] uppercase">
                        Live Template Preview with Representative Values
                      </span>
                      <span className="text-[10px] font-mono text-[var(--slate)]">
                        Approved FAIRO Master Template (1024 : 703)
                      </span>
                    </div>

                    <div className="w-full overflow-x-auto p-2 bg-neutral-900/10 rounded-panel border border-[var(--hairline)] shadow-inner">
                      <div
                        className="relative w-full aspect-[1024/703] bg-[#FCFCF9] rounded-lg overflow-hidden shadow-md select-none font-sans min-w-[640px]"
                      >
                        {/* Master Template Background Image */}
                        <img
                          src={certificateTemplateUrl || '/uploads/certificate-template.png'}
                          alt="Certificate Template"
                          className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
                        />

                        {/* Student Name Placeholder (Centered above line 1) */}
                        <div
                          className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 px-2 max-w-[58%] w-[58%] text-center z-10"
                          style={{
                            left: `${certificateConfig.nameX ?? 36}%`,
                            top: `${certificateConfig.nameY ?? 46}%`,
                            fontFamily: 'serif',
                            fontSize: `clamp(14px, 2.7vw, ${(certificateConfig.nameFontSize || 30)}px)`,
                            fontWeight: 700,
                            color: certificateConfig.nameFontColor || '#133E2F',
                            lineHeight: 1.2,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          Jane Doe (Representative Student)
                        </div>

                        {/* Course Title (Centered above line 2) */}
                        <div
                          className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 px-2 max-w-[58%] w-[58%] text-center z-10"
                          style={{
                            left: `${certificateConfig.titleX ?? 36}%`,
                            top: `${certificateConfig.titleY ?? 56.6}%`,
                            fontSize: `clamp(11px, 1.8vw, ${(certificateConfig.titleFontSize || 18)}px)`,
                            fontWeight: 700,
                            color: certificateConfig.titleFontColor || '#163A2B',
                            lineHeight: 1.25,
                          }}
                        >
                          {title || 'Applied AI Engineering & Large Language Models'}
                        </div>

                        {/* Date of Completion (Directly above DATE OF COMPLETION line) */}
                        <div
                          className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-center max-w-[24%] w-[24%] z-10"
                          style={{
                            left: `${certificateConfig.dateX ?? 19.7}%`,
                            top: `${certificateConfig.dateY ?? 76.5}%`,
                            fontSize: `clamp(8.5px, 1.25vw, ${(certificateConfig.dateFontSize || 13)}px)`,
                            fontWeight: 600,
                            color: certificateConfig.dateFontColor || '#1E3A2F',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          October 24, 2026
                        </div>

                        {/* Certificate ID (Directly above CERTIFICATE ID line) */}
                        <div
                          className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-center font-mono max-w-[24%] w-[24%] z-10"
                          style={{
                            left: `${certificateConfig.codeX ?? 49.1}%`,
                            top: `${certificateConfig.codeY ?? 76.5}%`,
                            fontSize: `clamp(8px, 1.15vw, ${(certificateConfig.codeFontSize || 12)}px)`,
                            fontWeight: 700,
                            color: certificateConfig.codeFontColor || '#1E3A2F',
                            letterSpacing: '0.06em',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          FA-CERT-SAMPLE01
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB: SEO */}
              {courseTab === 'seo' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-[var(--ink)] block">SEO Title</label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => {
                        markDirty();
                        setSeoTitle(e.target.value);
                      }}
                      placeholder={title || 'Course Title | FAIRO'}
                      className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                      SEO Meta Description
                    </label>
                    <textarea
                      rows={3}
                      value={seoDescription}
                      onChange={(e) => {
                        markDirty();
                        setSeoDescription(e.target.value);
                      }}
                      placeholder="Search engine summary..."
                      className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control text-xs outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. PHASE NODE WORKSPACE */}
          {selectedNode.type === 'phase' && phases[selectedNode.phaseIdx] && (
            <div className="card-tactile bg-[var(--paper)] p-6 space-y-6 shadow-xs border border-[var(--hairline)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--evergreen)]">
                    Phase {selectedNode.phaseIdx + 1} of {phases.length}
                  </span>
                  <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                    {phases[selectedNode.phaseIdx].title || `Phase ${selectedNode.phaseIdx + 1}`}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addTopic(selectedNode.phaseIdx)}
                    className="btn-evergreen px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Topic under Phase</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePhase(selectedNode.phaseIdx)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                    title="Delete Phase"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                    Phase Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={phases[selectedNode.phaseIdx].title}
                    onChange={(e) => updatePhase(selectedNode.phaseIdx, { title: e.target.value })}
                    placeholder="e.g. Phase 1 — Neural Foundations"
                    className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-semibold outline-none focus:border-[var(--evergreen)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                    Phase URL Slug
                  </label>
                  <input
                    type="text"
                    value={phases[selectedNode.phaseIdx].slug}
                    onChange={(e) => updatePhase(selectedNode.phaseIdx, { slug: e.target.value })}
                    placeholder="phase-1-slug"
                    className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                  Phase Description / Objectives Summary
                </label>
                <textarea
                  rows={2}
                  value={phases[selectedNode.phaseIdx].description || ''}
                  onChange={(e) => updatePhase(selectedNode.phaseIdx, { description: e.target.value })}
                  placeholder="Overview of topics and milestones in this phase..."
                  className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control outline-none focus:border-[var(--evergreen)]"
                />
              </div>

              {/* Phase Assessment Configuration Box */}
              <div className="p-4 bg-[var(--paper-warm)] rounded-panel border border-[var(--hairline)] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    <div>
                      <h4 className="font-display font-bold text-sm text-[var(--ink)]">
                        Phase Comprehension Assessment
                      </h4>
                      <p className="text-[11px] text-[var(--slate)] font-mono">
                        Students must pass this test to unlock subsequent phases.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      markDirty();
                      const curr = phases[selectedNode.phaseIdx].assessmentConfig;
                      const parsed = typeof curr === 'string' ? JSON.parse(curr || '{}') : curr || {};
                      const questions = parsed.questions || [];
                      questions.push({
                        question: `Core concept in ${phases[selectedNode.phaseIdx].title || 'this phase'}?`,
                        options: ['Modular software design', 'Skipping test suites', 'Hardcoding secrets', 'No error handling'],
                        correctIndex: 0,
                        explanation: 'Modular clean architecture isolate failures.',
                      });
                      updatePhase(selectedNode.phaseIdx, {
                        assessmentConfig: {
                          title: parsed.title || `${phases[selectedNode.phaseIdx].title} Test`,
                          passingScore: parsed.passingScore || 70,
                          maxAttempts: parsed.maxAttempts || 3,
                          instructions: parsed.instructions || 'Score 70% or higher to unlock the next phase.',
                          questions,
                        },
                      });
                    }}
                    className="btn-evergreen px-3 py-1 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Test Question</span>
                  </button>
                </div>

                {/* Question builder inline */}
                {(() => {
                  const cfg = phases[selectedNode.phaseIdx].assessmentConfig;
                  const parsed = typeof cfg === 'string' ? JSON.parse(cfg || '{}') : cfg || {};
                  const qs = parsed.questions || [];
                  if (qs.length === 0) {
                    return (
                      <div className="p-4 bg-white/60 rounded border border-dashed border-[var(--hairline)] text-center text-xs text-[var(--slate)]">
                        No assessment questions added for this phase yet. Click &quot;Add Test Question&quot; above.
                      </div>
                    );
                  }
                  return (
                    <div className="space-y-3">
                      {qs.map((q: QuizQuestionItem, qIdx: number) => (
                        <div key={qIdx} className="p-3 bg-white rounded border border-[var(--hairline)] space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-[10px] text-[var(--slate)]">
                              Question {qIdx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                markDirty();
                                const newQs = [...qs];
                                newQs.splice(qIdx, 1);
                                updatePhase(selectedNode.phaseIdx, {
                                  assessmentConfig: { ...parsed, questions: newQs },
                                });
                              }}
                              className="text-rose-500 hover:text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={q.question}
                            onChange={(e) => {
                              markDirty();
                              const newQs = [...qs];
                              newQs[qIdx].question = e.target.value;
                              updatePhase(selectedNode.phaseIdx, {
                                assessmentConfig: { ...parsed, questions: newQs },
                              });
                            }}
                            className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded outline-none"
                          />
                          <div className="space-y-1">
                            {q.options.map((opt: string, optIdx: number) => (
                              <div key={optIdx} className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name={`phase_${selectedNode.phaseIdx}_q_${qIdx}`}
                                  checked={q.correctIndex === optIdx}
                                  onChange={() => {
                                    markDirty();
                                    const newQs = [...qs];
                                    newQs[qIdx].correctIndex = optIdx;
                                    updatePhase(selectedNode.phaseIdx, {
                                      assessmentConfig: { ...parsed, questions: newQs },
                                    });
                                  }}
                                />
                                <input
                                  type="text"
                                  value={opt}
                                  onChange={(e) => {
                                    markDirty();
                                    const newQs = [...qs];
                                    newQs[qIdx].options[optIdx] = e.target.value;
                                    updatePhase(selectedNode.phaseIdx, {
                                      assessmentConfig: { ...parsed, questions: newQs },
                                    });
                                  }}
                                  className="flex-1 p-1 bg-[var(--daylight)] border border-[var(--hairline)] rounded text-xs outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* 3. TOPIC NODE WORKSPACE */}
          {selectedNode.type === 'topic' &&
            phases[selectedNode.phaseIdx]?.topics[selectedNode.topicIdx] && (
              <div className="card-tactile bg-[var(--paper)] p-6 space-y-6 shadow-xs border border-[var(--hairline)]">
                {(() => {
                  const topic = phases[selectedNode.phaseIdx].topics[selectedNode.topicIdx];
                  const hasSubtopics = topic.subtopics && topic.subtopics.length > 0;

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
                        <div>
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--evergreen)]">
                            Phase {selectedNode.phaseIdx + 1} &gt; Topic {selectedNode.topicIdx + 1}
                          </span>
                          <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                            {topic.title || `Topic ${selectedNode.topicIdx + 1}`}
                          </h2>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => addSubtopic(selectedNode.phaseIdx, selectedNode.topicIdx)}
                            className="btn-evergreen px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Lesson / Subtopic</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateTopic(selectedNode.phaseIdx, selectedNode.topicIdx)}
                            className="px-2.5 py-1.5 text-xs font-mono font-bold border border-[var(--hairline)] rounded bg-[var(--paper)] hover:bg-[var(--daylight)] inline-flex items-center gap-1 cursor-pointer"
                            title="Duplicate Topic and all lessons"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Duplicate</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTopic(selectedNode.phaseIdx, selectedNode.topicIdx)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                            title="Delete Topic"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                            Topic Title <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={topic.title}
                            onChange={(e) =>
                              updateTopic(selectedNode.phaseIdx, selectedNode.topicIdx, {
                                title: e.target.value,
                              })
                            }
                            placeholder="e.g. Neural Networks & Layers"
                            className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-semibold outline-none focus:border-[var(--evergreen)]"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                            Topic URL Slug
                          </label>
                          <input
                            type="text"
                            value={topic.slug}
                            onChange={(e) =>
                              updateTopic(selectedNode.phaseIdx, selectedNode.topicIdx, {
                                slug: e.target.value,
                              })
                            }
                            placeholder="topic-slug"
                            className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                          Topic Summary / Overview
                        </label>
                        <textarea
                          rows={2}
                          value={topic.description || ''}
                          onChange={(e) =>
                            updateTopic(selectedNode.phaseIdx, selectedNode.topicIdx, {
                              description: e.target.value,
                            })
                          }
                          placeholder="Brief description of what learners will study in this topic..."
                          className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control outline-none focus:border-[var(--evergreen)]"
                        />
                      </div>

                      {/* Subtopics vs Direct Lesson */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
                          <span className="font-mono font-bold text-xs uppercase text-[var(--ink)]">
                            Lessons in this Topic ({topic.subtopics?.length || 0})
                          </span>
                          <button
                            type="button"
                            onClick={() => addSubtopic(selectedNode.phaseIdx, selectedNode.topicIdx)}
                            className="text-xs font-mono font-bold text-[var(--evergreen)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add Lesson</span>
                          </button>
                        </div>

                        {hasSubtopics ? (
                          <div className="space-y-2">
                            {topic.subtopics.map((st, stIdx) => (
                              <div
                                key={st.id || stIdx}
                                className="p-3 bg-[var(--daylight)]/40 rounded-control border border-[var(--hairline)] flex items-center justify-between gap-3 hover:border-[var(--evergreen)]/40 transition-colors"
                              >
                                <div className="min-w-0">
                                  <h4 className="font-display font-bold text-xs text-[var(--ink)] truncate">
                                    {st.title || `Lesson ${stIdx + 1}`}
                                  </h4>
                                  <span className="text-[10px] font-mono text-[var(--slate)]">
                                    /{st.slug} &middot; {st.lessons?.[0]?.duration || '10 mins'}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedNode({
                                        type: 'subtopic',
                                        phaseIdx: selectedNode.phaseIdx,
                                        topicIdx: selectedNode.topicIdx,
                                        subtopicIdx: stIdx,
                                      })
                                    }
                                    className="btn-evergreen px-3 py-1 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Edit className="w-3 h-3" />
                                    <span>Edit Lesson Content</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      duplicateSubtopic(selectedNode.phaseIdx, selectedNode.topicIdx, stIdx)
                                    }
                                    className="p-1 text-[var(--slate)] hover:text-[var(--ink)] cursor-pointer"
                                    title="Duplicate Lesson"
                                  >
                                    <Copy className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteSubtopic(selectedNode.phaseIdx, selectedNode.topicIdx, stIdx)
                                    }
                                    className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-6 bg-[var(--daylight)]/20 rounded-panel border border-dashed border-[var(--hairline)] text-center space-y-2">
                            <p className="text-xs text-[var(--slate)]">
                              No lessons inside this topic yet. Add subtopics or direct lesson content.
                            </p>
                            <button
                              type="button"
                              onClick={() => addSubtopic(selectedNode.phaseIdx, selectedNode.topicIdx)}
                              className="btn-evergreen px-4 py-1.5 text-xs font-bold inline-block cursor-pointer"
                            >
                              + Add First Lesson
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

          {/* 4. SUBTOPIC / LESSON NODE WORKSPACE (RICH LESSON EDITOR & PREVIEW) */}
          {selectedNode.type === 'subtopic' &&
            phases[selectedNode.phaseIdx]?.topics[selectedNode.topicIdx]?.subtopics[
              selectedNode.subtopicIdx
            ] && (
              <div className="card-tactile bg-[var(--paper)] p-6 space-y-6 shadow-xs border border-[var(--hairline)]">
                {(() => {
                  const { phaseIdx, topicIdx, subtopicIdx } = selectedNode;
                  const phase = phases[phaseIdx];
                  const topic = phase.topics[topicIdx];
                  const subtopic = topic.subtopics[subtopicIdx];
                  const lesson = subtopic.lessons?.[0] || {
                    title: subtopic.title,
                    slug: subtopic.slug,
                    duration: '10 mins',
                    excerpt: '',
                    contentHtml: '<p>Write lesson content here...</p>',
                    status: 'published',
                    sortOrder: 1,
                  };

                  return (
                    <>
                      {/* Lesson Header Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
                        <div>
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--evergreen)]">
                            {phase.title} &gt; {topic.title} &gt; Lesson {subtopicIdx + 1}
                          </span>
                          <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                            {lesson.title || subtopic.title || `Lesson ${subtopicIdx + 1}`}
                          </h2>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Live Preview Toggle */}
                          <button
                            type="button"
                            onClick={() => setLessonPreviewMode(!lessonPreviewMode)}
                            className={`px-3 py-1.5 text-xs font-mono font-bold rounded-control border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              lessonPreviewMode
                                ? 'bg-[var(--evergreen)] text-white border-[var(--evergreen)]'
                                : 'bg-[var(--paper)] text-[var(--ink)] border-[var(--hairline)] hover:bg-[var(--daylight)]'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{lessonPreviewMode ? 'Back to Editor' : 'Student Preview'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => duplicateSubtopic(phaseIdx, topicIdx, subtopicIdx)}
                            className="px-2.5 py-1.5 text-xs font-mono font-bold border border-[var(--hairline)] rounded bg-[var(--paper)] hover:bg-[var(--daylight)] inline-flex items-center gap-1 cursor-pointer"
                            title="Duplicate Lesson"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Duplicate</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteSubtopic(phaseIdx, topicIdx, subtopicIdx)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                            title="Delete Lesson"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* LESSON PREVIEW MODE */}
                      {lessonPreviewMode ? (
                        <div className="p-6 bg-[var(--daylight)]/40 rounded-panel border border-[var(--hairline)] space-y-6">
                          <div className="space-y-2 border-b border-[var(--hairline)] pb-4">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--evergreen)]">
                              Previewing Lesson as Student
                            </span>
                            <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
                              {lesson.title || subtopic.title}
                            </h1>
                            <div className="flex items-center gap-3 text-xs font-mono text-[var(--slate)]">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{lesson.duration || '10 mins'}</span>
                              </span>
                            </div>
                            {lesson.excerpt && (
                              <p className="text-xs text-[var(--slate)] leading-relaxed italic pt-1">
                                {lesson.excerpt}
                              </p>
                            )}
                          </div>

                          {/* Video Preview if present */}
                          {lesson.videoUrl && (
                            <div className="aspect-video w-full rounded-control overflow-hidden border border-[var(--hairline)] shadow-xs">
                              <iframe
                                src={getSafeVideoEmbedUrl(lesson.videoUrl)}
                                className="w-full h-full"
                                allowFullScreen
                                title={lesson.title}
                              />
                            </div>
                          )}

                          {/* Download Attachment if present */}
                          {lesson.downloadUrl && (
                            <div className="p-3 bg-[var(--mint)]/40 rounded border border-[var(--evergreen)]/20 flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <FileDown className="w-4 h-4 text-[var(--evergreen)]" />
                                <span className="font-bold text-[var(--ink)]">
                                  {lesson.downloadLabel || 'Download Lesson Resource'}
                                </span>
                              </div>
                              <a
                                href={lesson.downloadUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-evergreen px-3 py-1 text-xs font-bold"
                              >
                                Download
                              </a>
                            </div>
                          )}

                          {/* Prose HTML */}
                          <div
                            className="prose-fairo max-w-none text-xs sm:text-sm leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: lesson.contentHtml || '<p>No content yet.</p>' }}
                          />
                        </div>
                      ) : (
                        /* LESSON EDITING MODE */
                        <div className="space-y-6">
                          {/* Title & Duration */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="sm:col-span-2 space-y-1.5">
                              <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                                Lesson Title <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                value={lesson.title || subtopic.title}
                                onChange={(e) =>
                                  updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                    title: e.target.value,
                                  })
                                }
                                placeholder="e.g. Byte-Pair Encoding and Tokenizers"
                                className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-semibold outline-none focus:border-[var(--evergreen)]"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                                Duration
                              </label>
                              <input
                                type="text"
                                value={lesson.duration || ''}
                                onChange={(e) =>
                                  updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                    duration: e.target.value,
                                  })
                                }
                                placeholder="e.g. 15 mins"
                                className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono outline-none"
                              />
                            </div>
                          </div>

                          {/* Excerpt */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                              Introductory Excerpt / Lead Paragraph
                            </label>
                            <textarea
                              rows={2}
                              value={lesson.excerpt || ''}
                              onChange={(e) =>
                                updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                  excerpt: e.target.value,
                                })
                              }
                              placeholder="Key concepts or overview sentence shown before lesson body..."
                              className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control outline-none focus:border-[var(--evergreen)] leading-relaxed"
                            />
                          </div>

                          {/* Video Embed Manager */}
                          <div className="p-4 bg-[var(--daylight)]/40 rounded-panel border border-[var(--hairline)] space-y-3">
                            <div className="flex items-center gap-2">
                              <Video className="w-4 h-4 text-[var(--evergreen)]" />
                              <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                                Video Embed URL (YouTube, Vimeo, MP4)
                              </label>
                            </div>
                            <input
                              type="text"
                              value={lesson.videoUrl || ''}
                              onChange={(e) =>
                                updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                  videoUrl: e.target.value,
                                })
                              }
                              placeholder="e.g. https://www.youtube.com/watch?v=... or https://player.vimeo.com/video/..."
                              className="w-full p-2 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded font-mono outline-none focus:border-[var(--evergreen)]"
                            />
                            {lesson.videoUrl && (
                              <div className="aspect-video w-full max-w-lg rounded overflow-hidden border border-[var(--hairline)] mt-2">
                                <iframe
                                  src={getSafeVideoEmbedUrl(lesson.videoUrl)}
                                  className="w-full h-full"
                                  allowFullScreen
                                  title="Video Preview"
                                />
                              </div>
                            )}
                          </div>

                          {/* Downloadable Resource Attachment Manager */}
                          <div className="p-4 bg-[var(--daylight)]/40 rounded-panel border border-[var(--hairline)] space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-[#6F63E0]" />
                                <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                                  Downloadable Resource Attachment
                                </label>
                              </div>
                              <button
                                type="button"
                                onClick={() => setLessonResourceModalOpen(true)}
                                className="btn-evergreen px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Upload className="w-3 h-3" />
                                <span>Upload File</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={lesson.downloadUrl || ''}
                                onChange={(e) =>
                                  updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                    downloadUrl: e.target.value,
                                  })
                                }
                                placeholder="Download URL (e.g. /uploads/guide.pdf)"
                                className="w-full p-2 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded font-mono outline-none"
                              />
                              <input
                                type="text"
                                value={lesson.downloadLabel || ''}
                                onChange={(e) =>
                                  updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                    downloadLabel: e.target.value,
                                  })
                                }
                                placeholder="Button Label (e.g. Download Architecture Notes)"
                                className="w-full p-2 text-xs bg-[var(--paper)] border border-[var(--hairline)] rounded outline-none"
                              />
                            </div>
                          </div>

                          {/* TipTap Rich Text Editor */}
                          <div className="space-y-1.5">
                            <label className="text-xs font-mono font-bold text-[var(--ink)] block">
                              Rich Lesson Content <span className="text-rose-500">*</span>
                            </label>
                            <TipTapEditor
                              contentHtml={lesson.contentHtml}
                              onChange={(html) =>
                                updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                  contentHtml: html,
                                })
                              }
                            />
                          </div>

                          {/* Practice Questions Builder */}
                          <div className="p-4 bg-[var(--paper-warm)] rounded-panel border border-[var(--hairline)] space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--evergreen)]">
                                <Sparkles className="w-4 h-4" />
                                <span>Lesson Knowledge Check Questions</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  markDirty();
                                  let currentQs = lesson.practiceQuestions;
                                  if (typeof currentQs === 'string') {
                                    try {
                                      currentQs = JSON.parse(currentQs);
                                    } catch {
                                      currentQs = [];
                                    }
                                  }
                                  const list = Array.isArray(currentQs) ? currentQs : [];
                                  list.push({
                                    question: 'What is the primary takeaway of this lesson?',
                                    options: ['Option A', 'Option B', 'Option C', 'Option D'],
                                    correctIndex: 0,
                                    explanation: 'Detailed explanation shown after student answers.',
                                  });
                                  updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                    practiceQuestions: list,
                                  });
                                }}
                                className="px-2.5 py-1 text-xs font-bold rounded-control bg-[var(--paper)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--evergreen)] cursor-pointer"
                              >
                                + Add Question
                              </button>
                            </div>

                            {(() => {
                              let currentQs = lesson.practiceQuestions;
                              if (typeof currentQs === 'string') {
                                try {
                                  currentQs = JSON.parse(currentQs);
                                } catch {
                                  currentQs = [];
                                }
                              }
                              const list = Array.isArray(currentQs) ? currentQs : [];
                              if (list.length === 0) {
                                return (
                                  <p className="text-[11px] font-mono text-[var(--slate)]">
                                    No practice questions configured for this lesson.
                                  </p>
                                );
                              }
                              return (
                                <div className="space-y-3">
                                  {list.map((q: QuizQuestionItem, qIdx: number) => (
                                    <div
                                      key={qIdx}
                                      className="p-3 bg-[var(--paper)] rounded border border-[var(--hairline)] space-y-2 text-xs"
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="font-mono font-bold text-[10px] text-[var(--slate)]">
                                          Question {qIdx + 1}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            markDirty();
                                            const newQs = [...list];
                                            newQs.splice(qIdx, 1);
                                            updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                              practiceQuestions: newQs,
                                            });
                                          }}
                                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                      <input
                                        type="text"
                                        value={q.question}
                                        onChange={(e) => {
                                          markDirty();
                                          const newQs = [...list];
                                          newQs[qIdx].question = e.target.value;
                                          updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                            practiceQuestions: newQs,
                                          });
                                        }}
                                        className="w-full p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded text-xs outline-none"
                                      />
                                      <div className="space-y-1">
                                        {q.options.map((opt: string, optIdx: number) => (
                                          <div key={optIdx} className="flex items-center gap-2">
                                            <input
                                              type="radio"
                                              name={`lesson_${phaseIdx}_${topicIdx}_${subtopicIdx}_${qIdx}`}
                                              checked={q.correctIndex === optIdx}
                                              onChange={() => {
                                                markDirty();
                                                const newQs = [...list];
                                                newQs[qIdx].correctIndex = optIdx;
                                                updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                                  practiceQuestions: newQs,
                                                });
                                              }}
                                            />
                                            <input
                                              type="text"
                                              value={opt}
                                              onChange={(e) => {
                                                markDirty();
                                                const newQs = [...list];
                                                newQs[qIdx].options[optIdx] = e.target.value;
                                                updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
                                                  practiceQuestions: newQs,
                                                });
                                              }}
                                              className="flex-1 p-1 bg-[var(--daylight)] border border-[var(--hairline)] rounded text-xs outline-none"
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
        </main>
      </div>

      {/* COVER IMAGE MODAL */}
      <MediaUploadModal
        isOpen={coverModalOpen}
        onClose={() => setCoverModalOpen(false)}
        onSelect={(media) => {
          markDirty();
          setThumbnail(media.url);
        }}
        title="Select Course Cover Image"
        allowedTypes="images"
      />

      {/* LESSON RESOURCE MODAL */}
      <MediaUploadModal
        isOpen={lessonResourceModalOpen}
        onClose={() => setLessonResourceModalOpen(false)}
        onSelect={(media) => {
          markDirty();
          if (selectedNode.type === 'subtopic') {
            const { phaseIdx, topicIdx, subtopicIdx } = selectedNode;
            updateSubtopicLesson(phaseIdx, topicIdx, subtopicIdx, {
              downloadUrl: media.url,
              downloadLabel: media.filename || 'Download Attached Resource',
            });
          }
        }}
        title="Upload or Select Lesson Resource File"
        allowedTypes="all"
      />
    </div>
  );
}
