'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import CourseForm from '@/components/admin/CourseForm';
import { Loader2 } from 'lucide-react';

export default function EditCoursePage() {
  const params = useParams();
  const id = params?.id as string;
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/courses/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Course not found');
        return res.json();
      })
      .then((data) => {
        if (data.course) {
          setCourse(data.course);
        } else {
          setError('Course data missing');
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch course');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="p-16 text-center text-xs font-mono text-[var(--slate)] flex items-center justify-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[var(--evergreen)]" />
        <span>Loading course details...</span>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="card-tactile p-8 text-center text-xs text-[var(--danger)] bg-rose-50 border border-rose-200">
        {error || 'Course not found'}
      </div>
    );
  }

  return <CourseForm initialData={course} isEdit={true} />;
}
